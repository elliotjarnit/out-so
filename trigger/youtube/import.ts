import ytdl from "ytdl-core";
import { task } from "@trigger.dev/sdk/v3";
import {
  S3Client,
  PutObjectCommand
} from "@aws-sdk/client-s3";

const S3 = new S3Client({
  region: "auto",
  endpoint: `https://0e3f711f1998a9ce7b9e3467d088988f.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.AWS_KEY ?? '',
    secretAccessKey: process.env.AWS_SECRET ?? '',
  },
});

export const youtubeImportTask = task({
  id: "youtube-import",
  queue: {
    concurrencyLimit: 1,
  },
  run: async (payload: {
    providerId: string,
    ids: string[],
    user: string
  }, { ctx }) => {
    let addedIds: string[] = [];

    for (const id of payload.ids) {
      const videoInfo = await ytdl.getInfo(id);
      const video: any = ytdl.downloadFromInfo(videoInfo);

      const videoDB: any = await fetch(process.env.API_BASE_URL + '/trigger-dev/create-video', {
        method: 'POST',
        body: JSON.stringify({
          trigger_secret: process.env.API_SECRET,
          payload: {
            user: payload.user,
            title: videoInfo.videoDetails.title,
            description: videoInfo.videoDetails.description,
            thumbnail: videoInfo.videoDetails.thumbnails[0].url,
            uploadedTo: [
              {
                id: payload.providerId,
                platform: 'youtube',
                platformId: id,
              }
            ]
          }
        })
      })

      const blobLocation = `${payload.user}/${videoDB[0].id}.mp4`

      await S3.send(new PutObjectCommand({
        Bucket: process.env.CF_BUCKET ?? 'nuxt-blob',
        Key: blobLocation,
        Body: video,
        ContentType: 'video/mp4',
      }));

      await fetch(process.env.API_BASE_URL + '/trigger-dev/update-blob-location', {
        method: 'POST',
        body: JSON.stringify({
          trigger_secret: process.env.API_SECRET,
          payload: {
            blobLocation,
            videoId: videoDB[0].id
          }
        })
      })

      addedIds.push(videoDB[0].id.toString());
    }

    return addedIds;
  },
});
