import { task, logger, metadata } from "@trigger.dev/sdk/v3";
import { youtubeVideoImportTask } from "~/trigger/youtube/import-video";
import { removeExistingIds } from "~/trigger/utils";
import { prisma, refreshToken, decryptToken } from "~/trigger/utils";

export const youtubeImportTask = task({
  id: "youtube-import-channel",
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
    youtubeChannelId: string;
    user: string;
    videoLimit: number;
    ids?: string[];
  }, { ctx }) => {
    metadata.set("progress", 0);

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

    const tokenData = await refreshToken("YOUTUBE", await decryptToken(provider.refreshToken));

    const videoPlaylistRes = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${payload?.youtubeChannelId}`,
      {
        headers: {
          Authorization: `Bearer ${tokenData?.access_token}`,
        },
      },
    );
    const videoPlaylistData: any = await videoPlaylistRes.json();
    const playlistId =
      videoPlaylistData?.items[0]?.contentDetails?.relatedPlaylists?.uploads;
    const shortsId = "UUSH" + videoPlaylistData?.items[0]?.id.substring(2);

    const videosRes = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?fields=items(snippet(resourceId(videoId)),status(privacyStatus)),nextPageToken&part=snippet,status&playlistId=${playlistId}&maxResults=50`,
      {
        headers: {
          Authorization: `Bearer ${tokenData?.access_token}`,
        },
      },
    );
    const videosData: any = await videosRes.json();

    logger.log("Fetched videos", videosData);

    while (videosData.nextPageToken) {
      const nextPageRes = await fetch(
        `https://www.googleapis.com/youtube/v3/playlistItems?fields=items(snippet(resourceId(videoId)),status(privacyStatus)),nextPageToken&part=snippet,status&playlistId=${playlistId}&maxResults=50&pageToken=${videosData.nextPageToken}`,
        {
          headers: {
            Authorization: `Bearer ${tokenData?.access_token}`,
          },
        },
      );
      const nextPageData: any = await nextPageRes.json();
      videosData.items.push(...nextPageData.items);
      videosData.nextPageToken = nextPageData.nextPageToken;
    }

    const shortsRes = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?fields=items(snippet(resourceId(videoId))),nextPageToken&part=snippet&playlistId=${"UUSH" + playlistId.substring(2)}&maxResults=50`,
      {
        headers: {
          Authorization: `Bearer ${tokenData?.access_token}`,
        },
      },
    );
    const shortsData: any = await shortsRes.json();

    while (shortsData.nextPageToken) {
      const nextPageRes = await fetch(
        `https://www.googleapis.com/youtube/v3/playlistItems?fields=items(snippet(resourceId(videoId)),status(privacyStatus)),nextPageToken&part=snippet,status&playlistId=${shortsId}&maxResults=50&pageToken=${shortsData.nextPageToken}`,
        {
          headers: {
            Authorization: `Bearer ${tokenData?.access_token}`,
          },
        },
      );
      const nextPageData: any = await nextPageRes.json();
      shortsData.items.push(...nextPageData.items);
      shortsData.nextPageToken = nextPageData.nextPageToken;
    }

    let shortIds = [];
    if (shortsData.items) {
      shortIds = shortsData.items.map(
        (item: any) => item.snippet.resourceId.videoId,
      );
    }

    // Remove all private videos
    for (let i = 0; i < videosData.items.length; i++) {
      if (videosData.items[i].status.privacyStatus === "private") {
        videosData.items.splice(i, 1);
        i--;
      }
    }

    let ids = videosData.items.map(
      (item: any) => item.snippet.resourceId.videoId,
    );

    logger.info("Fetched videos", {
      ids: ids,
      shorts: shortIds,
    });

    if (payload.ids && payload.ids.length > 0) {
      logger.info("Filtering videos by ids", {
        ids: payload.ids,
      });
      ids = ids.filter((id: string) => payload.ids?.includes(id));
      logger.info("Filtered videos", {
        ids: ids,
      });
    }

    if (ids.length > payload.videoLimit) {
      logger.info("Limiting videos to", {
        limit: payload.videoLimit,
        total: ids.length,
      });
      ids.splice(payload.videoLimit);
      logger.info("Limited videos", {
        ids: ids,
      });
    }

    logger.info("Ids to import", {
      ids: ids,
    });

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

      logger.log("Fetching video details");
      const videoDetailItems: any[] = [];
      let nextPageToken = "";
      for (let j = 0; j < batchIds.length; j += 50) {
        const ids = batchIds.slice(j, j + 50);
        let url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${ids.join(",")}&fields=items(id,contentDetails(duration),snippet(title,description,tags,thumbnails,publishedAt)),nextPageToken&maxResults=50`;
        if (nextPageToken) {
          url += `&pageToken=${nextPageToken}`;
        }

        const videoDetailQuery = await fetch(url, {
          headers: {
            Authorization: `Bearer ${tokenData?.access_token}`,
          },
        });
        const videoDetails = await videoDetailQuery.json();
        logger.log("Fetched video details", videoDetails);
        videoDetailItems.push(...videoDetails.items);
        nextPageToken = videoDetails.nextPageToken;
      }

      const newBatchIds: string[] = [];
      for (const id of batchIds) {
        if (videoDetailItems.find((item: any) => item.id === id)) {
          newBatchIds.push(id);
        }
      }
      batchIds = newBatchIds;

      // Duration is in ISO 8601 format
      // If over 60 minutes, skip
      for (let j = 0; j < videoDetailItems.length; j++) {
        const video = videoDetailItems[j];
        if (video?.contentDetails?.duration) {
          const duration = video.contentDetails.duration;
          if (duration.includes("H")) {
            const hours = parseInt(duration.split("H")[0].replace("PT", ""));
            if (hours > 1) {
              batchIds.splice(batchIds.indexOf(video.id), 1);
              videoDetailItems.splice(j, 1);
              j--;
            }
          }
        }
      }

      if (batchIds.length === 0) {
        continue;
      }

      const result = await youtubeVideoImportTask.batchTriggerAndWait([
        ...batchIds.map((id: string) => {
          const video = videoDetailItems.find((item: any) => item.id === id);
          const lastThumbnail =
            video?.snippet?.thumbnails[
              Object.keys(video?.snippet?.thumbnails)[
                Object.keys(video?.snippet?.thumbnails)?.length - 1
              ]
            ];
        
          return {
            payload: {
              providerId: payload.providerId,
              providerPicture: payload.providerPicture,
              videoDetails: {
                id: id,
                title: video?.snippet?.title,
                description: video?.snippet?.description,
                thumbnail: lastThumbnail?.url || '',
                tags: video?.snippet?.tags || ["out.so"],
                shortForm: shortIds.includes(id),
                url: `https://www.youtube.com/watch?v=${id}`,
                privacyStatus: "PUBLIC" as PrivacyStatusYoutube,
                uploadTime: new Date(video?.snippet?.publishedAt)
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
              },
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
