import { task, logger } from "@trigger.dev/sdk/v3";
import {youtubeVideoImportTask} from "./import-video";


export const youtubeImportTask = task({
  id: "youtube-import-channel",
  queue: {
    concurrencyLimit: 1,
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    providerId: string,
    ids: string[],
    user: string,
    accessToken: string,
  }, { ctx }) => {
    const ids = payload.ids;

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

      await youtubeVideoImportTask.batchTriggerAndWait([
        ...batchIds.map((id: string) => ({payload: {
          providerId: payload.providerId,
          videoId: id,
          user: payload.user,
          accessToken: payload.accessToken,
        }}))
      ])
    }
  },
});
