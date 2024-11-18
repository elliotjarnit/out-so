import { task, logger } from "@trigger.dev/sdk/v3";
import { S3Client } from "@aws-sdk/client-s3";

import { Upload } from "@aws-sdk/lib-storage";
import { metadata } from "@trigger.dev/sdk/dist/esm/v3";

const S3 = new S3Client({
  region: "auto",
  endpoint: `https://0e3f711f1998a9ce7b9e3467d088988f.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.AWS_KEY ?? "",
    secretAccessKey: process.env.AWS_SECRET ?? "",
  },
});

export const tiktokVideoImportTask = task({
  id: "tiktok-import-video",
  queue: {
    concurrencyLimit: 10,
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    providerId: string;
    videoInfo: {
      id: string;
      title: string;
      description: string;
      thumbnailURL: string;
    };
    user: number;
    accessToken: string;
  }) => {
    await metadata.set("progress", 0);
    logger.info("Importing video " + payload.videoInfo.id);

    logger.info("Creating video in database");
    let videoDB: any = await fetch(
      process.env.API_BASE_URL + "/trigger-dev/create-video",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          trigger_secret: process.env.API_SECRET,
          payload: {
            user: payload.user,
            title: payload.videoInfo.title,
            description: payload.videoInfo.description,
            thumbnail: payload.videoInfo.thumbnailURL,
            uploadedTo: [
              {
                id: payload.providerId,
                platform: "tiktok",
                platformId: payload.videoInfo.id,
              },
            ],
          },
        }),
      },
    );

    if (!videoDB.ok) {
      const json = await videoDB.json();
      if (json.message == "Video already exists") {
        logger.error("Video already exists");
        return;
      }

      console.error(
        "URL",
        process.env.API_BASE_URL + "/trigger-dev/create-video",
      );
      console.error("Status", videoDB.status);
      console.error("Error", json);
      throw new Error("Failed to create video");
    }

    videoDB = await videoDB.json();
    logger.info("Video created in database", videoDB);

    logger.info("Fetching video download URL");
    const videoDownloadAPI = await fetch(
      `https://api22-normal-c-alisg.tiktokv.com/aweme/v1/feed/?aweme_id=${payload?.videoInfo?.id}&iid=7318518857994389254&device_id=7318517321748022790&channel=googleplay&app_name=musical_ly&version_code=300904&device_platform=android&device_type=ASUS_Z01QD&version=9`,
    );
    const videoDownloadAPIData = await videoDownloadAPI.json();
    logger.info("Fetched video download URL", videoDownloadAPIData);

    logger.info("Downloading video");
    const videoDownloadURL =
      videoDownloadAPIData.aweme_list[0].video.play_addr.url_list[0];
    const video = await fetch(videoDownloadURL);
    if (!video.body) {
      throw new Error("Failed to download video");
    }
    logger.info("Video downloaded");

    logger.info("Uploading blob to video storage");
    const blobLocation = `${payload.user}/${videoDB[0].id}.mp4`;
    const upload = new Upload({
      client: S3,
      params: {
        Bucket: process.env.CF_BUCKET ?? "nuxt-blob",
        Key: blobLocation,
        Body: video.body,
      },
    });
    await upload.done();
    logger.info("Blob uploaded", {
      blobLocation,
    });

    logger.info("Updating blob location in database");
    let blobUpdate: any = await fetch(
      process.env.API_BASE_URL + "/trigger-dev/update-blob-location",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          trigger_secret: process.env.API_SECRET,
          payload: {
            blobLocation,
            videoId: videoDB[0].id,
          },
        }),
      },
    );

    blobUpdate = await blobUpdate.json();
    logger.info("Blob location updated in database", blobUpdate);

    logger.info("Video imported successfully");
    await metadata.set("progress", 1);
  },
});
