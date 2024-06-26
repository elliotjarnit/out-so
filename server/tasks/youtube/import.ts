import ytdl from "ytdl-core";
import {videos} from "~/server/database/schema";

export default defineTask({
  meta: {
    name: "youtube:import",
    description: "Import videos from YouTube to Out",
  },
  async run({ payload, context }) {
    const providerId = payload?.providerId as string ?? '';
    const ids: string[] = payload?.ids as string[] ?? [];
    const user: string = payload?.user as string ?? '';

    for (const id of ids) {
      const videoInfo = await ytdl.getInfo(id);
      const video: any = ytdl.downloadFromInfo(videoInfo);

      const videoDB = await useDrizzle().insert(videos).values({
        user,
        title: videoInfo.videoDetails.title,
        description: videoInfo.videoDetails.description,
        thumbnail: videoInfo.videoDetails.thumbnails[0].url,
        uploadedTo: JSON.stringify([
          {
            id: providerId,
            platform: 'youtube',
            platformId: id,
          }
        ]),
        created: Date.now(),
        updated: Date.now()
      }).returning();

      const blobLocation = `${user}/${videoDB[0].id}.mp4`
      await hubBlob().put(blobLocation, video)

      await useDrizzle().update(videos).set({
        blobLocation,
        updated: Date.now()
      }).where(eq(videos.id, videoDB[0].id))
    }

    return {
      result: "Success"
    }
  }
});
