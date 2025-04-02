import { task, logger, metadata } from "@trigger.dev/sdk/v3";
import { tiktokVideoImportTask } from "./import-video";
import { prisma, removeExistingIds, refreshToken } from "~/trigger/utils";

export const tiktokImportTask = task({
  id: "tiktok-import-channel",
  queue: {
    concurrencyLimit: 1,
  },
  retry: {
    maxAttempts: 0,
  },
  maxDuration: 3600,
  run: async (payload: {
    providerId: number;
    providerPicture: string;
    user: string;
  }, { ctx }) => {
    metadata.set("progress", 0);
    logger.info("Importing TikTok channel");

    const provider = await prisma.provider.findUnique({
      where: {
        id: payload.providerId,
      },
    });

    if (!provider) {
      throw new Error("Provider not found");
    }

    const tokenData = await refreshToken("TIKTOK", provider.refreshToken);

    logger.info("Fetching video details");
    const videosReq = await fetch(
      `https://open.tiktokapis.com/v2/video/list/?fields=id,title,video_description,cover_image_url,share_url`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenData?.access_token}`,
        },
        body: JSON.stringify({
          max_count: 20,
        }),
      },
    );

    const videosData: any = await videosReq.json();
    logger.info("Video details fetched", videosData);

    const videos = videosData.data.videos;
    logger.info("Fetched " + videos.length + " videos");

    while (videosData.data.has_more) {
      const nextVideosReq = await fetch(
        `https://open.tiktokapis.com/v2/video/list/?fields=id,title,video_description,cover_image_url,share_url`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenData?.access_token}`,
          },
          body: JSON.stringify({
            max_count: 20,
            cursor: videosData.data.cursor,
          }),
        },
      );

      const nextVideosData: any = await nextVideosReq.json();
      videos.push(...nextVideosData.data.videos);
      videosData.data = nextVideosData.data;
      logger.info("Fetched " + videos.length + " videos");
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

      const result = await tiktokVideoImportTask.batchTriggerAndWait([
        ...batchIds.map((id: string) => {
          const video = videos.find((video: any) => video.id === id);
          const url = video.share_url.split("?")[0];
          return {
            payload: {
              providerId: payload.providerId,
              providerPicture: payload.providerPicture,
              videoDetails: {
                id: id,
                title: video.title as string,
                description: video.video_description as string,
                thumbnail: video.cover_image_url,
                url,
              },
              user: payload.user,
            },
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
                navigateTo: `dashboard/tasks/${ctx.task.id.replace("run_", "")}`,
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
            navigateTo: `dashboard/tasks/${ctx.task.id.replace("run_", "")}`,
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
