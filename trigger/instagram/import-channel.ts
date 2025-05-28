import { task, logger, metadata } from "@trigger.dev/sdk/v3";
import { instagramVideoImportTask } from "./import-video";
import { prisma, removeExistingIds, refreshToken, decryptToken } from "~/trigger/utils";

export const instagramImportTask = task({
  id: "instagram-import-channel",
  queue: {
    concurrencyLimit: 1,
  },
  retry: {
    maxAttempts: 0,
  },
  maxDuration: 3600,
  run: async (payload: {
    providerId: string;
    providerPicture: string;
    user: string;
    videoLimit: number;
    ids?: string[];
  }, { ctx }) => {
    metadata.set("progress", 0);
    logger.info("Importing Instagram channel");

    if (payload.videoLimit < 1) {
      throw new Error("Video limit cannot be less than 1");
    }

    if (payload.videoLimit > 1000) {
      throw new Error("Video limit cannot be more than 1000");
    }

    const provider = await prisma.provider.findUnique({
      where: {
        id: payload.providerId,
      },
    });

    if (!provider) {
      throw new Error("Provider not found");
    }

    const tokenData = await refreshToken("INSTAGRAM", await decryptToken(provider.refreshToken));

    logger.info("Fetching media details");
    const mediaReq = await fetch(
      `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp`,
      {
        headers: {
          Authorization: `Bearer ${tokenData?.access_token}`,
        },
      },
    );

    const mediaData: any = await mediaReq.json();
    logger.info("Media details fetched", mediaData);

    let videos = mediaData.data.filter((item: any) => item.media_type === "VIDEO");
    logger.info("Fetched " + videos.length + " videos");

    while (mediaData.paging?.next) {
      const nextMediaReq = await fetch(mediaData.paging.next, {
        headers: {
          Authorization: `Bearer ${tokenData?.access_token}`,
        },
      });

      const nextMediaData: any = await nextMediaReq.json();
      videos.push(...nextMediaData.data.filter((item: any) => item.media_type === "VIDEO"));
      mediaData.paging = nextMediaData.paging;
      logger.info("Fetched " + videos.length + " videos");
    }

    if (payload.ids && payload.ids.length > 0) {
      videos = videos.filter((video: any) => payload.ids?.includes(video.id));
    }

    if (videos.length > payload.videoLimit) {
      videos = videos.slice(0, payload.videoLimit);
    }

    const ids = videos.map((video: any) => video.id);

    // Batch trigger up to 500 videos at a time
    const batch = 500;
    for (let i = 0; i < ids.length; i += batch) {
      let batchIds: string[] = ids.slice(i, i + batch);
      batchIds = await removeExistingIds(batchIds, payload.user);

      if (batchIds.length === 0) {
        continue;
      }

      logger.log("Importing batch " + (i / batch + 1), {
        ids: batchIds,
      });

      const result = await instagramVideoImportTask.batchTriggerAndWait([
        ...batchIds.map((id: string) => {
          const video = videos.find((video: any) => video.id === id);
          return {
            payload: {
              providerId: payload.providerId,
              providerPicture: payload.providerPicture,
              videoDetails: {
                id: id,
                title: video.caption?.split('\n')[0] || "Instagram Video",
                description: video.caption || "",
                thumbnail: video.thumbnail_url || video.media_url,
                url: video.media_url,
                privacyStatus: "PUBLIC" as PrivacyStatusInstagram,
                uploadTime: new Date(video.timestamp)
              },
              user: payload.user,
            },
            options: {
              concurrencyKey: payload.user,
            }
          };
        }),
      ]);

      const failed: string[] = [];
      for (const run of result.runs) {
        if (!run.ok) {
          failed.push(run.id);
        }
      }

      // Check if all runs failed
      if (failed.length === batchIds.length) {
        const user = await prisma.user.findUnique({
          where: {
            id: payload.user,
          },
          select: {
            settings: true,
          },
        });
        const settings = JSON.parse(user?.settings || "{}");
        if (settings.notifications.site.tasks && settings.notifications.site.failedTasks) {
          await prisma.notification.create({
            data: {
              user: {
                connect: {
                  id: payload.user,
                },
              },
              type: "TASK_FAILED",
              data: {
                type: "IMPORT",
                navigateTo: `dashboard/tasks/${ctx.run.id.replace("run_", "")}`,
                provider: {
                  id: provider?.id,
                  data: provider?.data,
                  type: provider?.type
                }
              }
            },
          });
        }
        throw new Error("Something went very wrong, aborting...");
      }
    }

    const user = await prisma.user.findUnique({
      where: {
        id: payload.user,
      },
      select: {
        settings: true,
      },
    });
    const settings = JSON.parse(user?.settings || "{}");
    if (settings.notifications.site.tasks && settings.notifications.site.completedImports) {
      await prisma.notification.create({
        data: {
          user: {
            connect: {
              id: payload.user,
            },
          },
          type: "TASK_COMPLETE",
          data: {
            type: "IMPORT",
            navigateTo: `dashboard/tasks/${ctx.run.id.replace("run_", "")}`,
            provider: {
              id: provider?.id,
              data: provider?.data,
              type: provider?.type
            }
          }
        },
      });
    }
    logger.log("Imported all videos");
    metadata.set("progress", 1);
  },
}); 