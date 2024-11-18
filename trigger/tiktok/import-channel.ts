import { task, logger } from "@trigger.dev/sdk/v3";
import { tiktokVideoImportTask } from "./import-video";
import { removeExistingIds } from "~/trigger/utils";
import { metadata } from "@trigger.dev/sdk/dist/esm/v3";

export const tiktokImportTask = task({
  id: "tiktok-import-channel",
  queue: {
    concurrencyLimit: 1,
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    providerId: string;
    user: number;
    accessToken: string;
  }) => {
    await metadata.set("progress", 0);
    logger.info("Importing TikTok channel");

    logger.info("Fetching video details");
    const videosReq = await fetch(
      `https://open.tiktokapis.com/v2/video/list/?fields=id,title,description`,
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
    logger.info("Video detailed fetched", videosData);

    const videos = videosData.data.videos;
    logger.info("Fetched " + videos.length + " videos");

    const ids = videos.map((video: any) => video.id);

    // Batch trigger up to 100 videos at a time
    const batch = 100;
    for (let i = 0; i < ids.length; i += batch) {
      let batchIds: string[] = ids.slice(i, i + batch);

      batchIds = await removeExistingIds(batchIds);

      if (batchIds.length === 0) {
        continue;
      }

      logger.log("Importing batch " + (i / batch + 1), {
        ids: batchIds,
      });

      await tiktokVideoImportTask.batchTriggerAndWait([
        ...batchIds.map((id: string) => ({
          payload: {
            providerId: payload.providerId,
            videoInfo: {
              id: id,
              title: videos.find((video: any) => video.id === id)
                .title as string,
              description: videos.find((video: any) => video.id === id)
                .description as string,
              thumbnailURL: "",
            },
            user: payload.user,
            accessToken: payload.accessToken,
          },
        })),
      ]);
    }
    await metadata.set("progress", 1);
  },
});
