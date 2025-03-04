import { task, logger, metadata } from "@trigger.dev/sdk/v3";
import { tiktokVideoImportTask } from "./import-video";
import { removeExistingIds } from "~/trigger/utils";

export const tiktokImportTask = task({
  id: "tiktok-import-channel",
  queue: {
    concurrencyLimit: 1,
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    providerId: number;
    providerPicture: string;
    user: string;
    accessToken: string;
  }) => {
    metadata.set("progress", 0);
    logger.info("Importing TikTok channel");

    logger.info("Fetching video details");
    const videosReq = await fetch(
      `https://open.tiktokapis.com/v2/video/list/?fields=id,title,video_description,cover_image_url,share_url`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${payload?.accessToken}`,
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

    const ids = videos.map((video: any) => video.id);

    // Batch trigger up to 100 videos at a time
    const batch = 100;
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
              accessToken: payload.accessToken,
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
        throw new Error("Something went very wrong, aborting...");
      }
    }

    logger.log("Imported all videos");
    metadata.set("progress", 1);
  },
});
