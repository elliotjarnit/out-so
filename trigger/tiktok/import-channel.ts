import { task, logger } from "@trigger.dev/sdk/v3";
import { tiktokVideoImportTask } from "./import-video";

export const tiktokImportTask = task({
  id: "tiktok-import-channel",
  queue: {
    concurrencyLimit: 1,
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    providerId: string,
    user: number,
    accessToken: string,
  }, { ctx }) => {
    logger.info("Importing TikTok channel");

    logger.info("Fetching video details");
    const videosReq = await fetch(`https://open.tiktokapis.com/v2/video/list/?fields=id,title,description`, {
      method: 'POST',
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${payload?.accessToken}`,
      },
      body: JSON.stringify({
        max_count: 20
      })
    });

    const videosData: any = await videosReq.json();
    logger.info("Video detailed fetched", videosData)

    const videos = videosData.data.videos;
    logger.info("Fetched " + videos.length + " videos");

    const ids = videos.map((video: any) => video.id);

    // Batch trigger up to 100 videos at a time
    const batch = 100;
    for (let i = 0; i < ids.length; i += batch) {
      let batchIds = ids.slice(i, i + batch);

      logger.log("Importing batch " + ((i / batch) + 1), {
        ids: batchIds
      });

      let existingIdsReq: any = await fetch(process.env.API_BASE_URL + '/trigger-dev/check-existing-videos', {
        method: 'POST',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          trigger_secret: process.env.API_SECRET,
          payload: {
            ids: batchIds
          }
        })
      })

      const existingIds = await existingIdsReq.json()

      batchIds = batchIds.filter((id: string) => !existingIds.includes(id))

      await tiktokVideoImportTask.batchTriggerAndWait([
        ...batchIds.map((id: string) => ({payload: {
            providerId: payload.providerId,
            video: {
              id: id,
              title: videos.find((video: any) => video.id === id).title,
              description: videos.find((video: any) => video.id === id).description,
              thumbnailURL: ''
            },
            user: payload.user,
            accessToken: payload.accessToken,
          }}))
      ])
    }
  },
});
