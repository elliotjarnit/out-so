import ytdl from "@distube/ytdl-core";
import { task, logger } from "@trigger.dev/sdk/v3";
import {
  S3Client,
} from "@aws-sdk/client-s3";

import {
  Upload
} from "@aws-sdk/lib-storage";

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
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    providerId: string,
    ids: string[],
    user: string,
    accessToken: string,
  }, { ctx }) => {
    let addedIds: string[] = [];

    const options = {
      requestOptions: {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3',
          'Authorization': 'Bearer ' + payload.accessToken
        }
      }
    }

    for (const id of payload.ids) {
      await logger.trace(`Import Video (${id})`, async (span) => {
        try {
          const videoInfo = await ytdl.getInfo(id, options);
          const video: any = ytdl.downloadFromInfo(videoInfo, options);

          let videoDB: any = await fetch(process.env.API_BASE_URL + '/trigger-dev/create-video', {
            method: 'POST',
            headers: {
              "Content-Type": "application/json",
            },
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

          if (!videoDB.ok) {
            const json = await videoDB.json();
            if (json.message == 'Video already exists') {
              logger.info("Video already exists, skipping", {
                videoId: id
              });
              return;
            }

            console.error("URL", process.env.API_BASE_URL + '/trigger-dev/create-video')
            console.error("Status", videoDB.status);
            console.error("Error", json);
            throw new Error("Failed to create video");
          }

          videoDB = await videoDB.json();
          logger.info("Video created", videoDB);

          const blobLocation = `${payload.user}/${videoDB[0].id}.mp4`

          const upload = new Upload({
            client: S3,
            params: {
              Bucket: process.env.CF_BUCKET ?? 'nuxt-blob',
              Key: blobLocation,
              Body: video,
            },
          })

          await upload.done();

          logger.info("Blob uploaded", {
            blobLocation,
            videoId: videoDB[0].id
          });

          let blobUpdate: any = await fetch(process.env.API_BASE_URL + '/trigger-dev/update-blob-location', {
            method: 'POST',
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              trigger_secret: process.env.API_SECRET,
              payload: {
                blobLocation,
                videoId: videoDB[0].id
              }
            })
          })
          blobUpdate = await blobUpdate.json();
          logger.info("Blob location updated", blobUpdate);

          addedIds.push(videoDB[0].id.toString());
        } catch (e) {
          console.error("Error caught: ", e);
        }
      });
    }

    return addedIds;
  },
});
