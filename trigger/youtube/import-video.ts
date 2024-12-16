import { task, logger, metadata } from "@trigger.dev/sdk/v3";
import { S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { parse, refreshTokenFromProvider } from "../utils";
import { platform } from "node:os";
// @ts-expect-error Package is not typed
import { BcDLP } from "bc-dlp";

const S3 = new S3Client({
  region: "auto",
  endpoint: `https://0e3f711f1998a9ce7b9e3467d088988f.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.AWS_KEY ?? "",
    secretAccessKey: process.env.AWS_SECRET ?? "",
  },
});

let ytPath = "/usr/bin/yt-dlp";
if (platform() === "darwin") {
  ytPath = `/opt/homebrew/bin/yt-dlp`;
}
const ytdl = new BcDLP(ytPath);

export const youtubeVideoImportTask = task({
  id: "youtube-import-video",
  queue: {
    concurrencyLimit: 10,
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    providerId: number;
    videoId: string;
    user: number;
    accessToken: string;
  }) => {
    metadata.set("progress", 0);
    logger.info("Importing video " + payload.videoId);

    const url = `https://www.youtube.com/watch?v=${payload.videoId}`;

    const tokenData = await refreshTokenFromProvider(payload.providerId);
    logger.info("Fetching video info");
    const videoInfo = await ytdl.getVideoInfo([
      url,
      "--add-headers",
      `Authorization:${tokenData?.token_type} ${tokenData?.access_token}`,
      "-vU",
    ]);
    logger.info("Video info fetched", parse(videoInfo));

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
            title: videoInfo.title,
            description: videoInfo.description,
            thumbnail: videoInfo.thumbnail,
            uploadedTo: [
              {
                id: payload.providerId,
                platform: "YOUTUBE",
                platformId: payload.videoId,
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
    logger.info("Video created in database", parse(videoDB));

    logger.info("Downloading video");
    logger.info(videoInfo.videoDetails.videoId);
    const video = ytdl.execStream([url]);
    logger.info("Video downloaded successfully");

    logger.info("Uploading blob to video storage");
    const blobLocation = `${payload.user}/${videoDB.id}.mp4`;
    try {
      const upload = new Upload({
        client: S3,
        params: {
          Bucket: process.env.CF_BUCKET ?? "out-videos",
          Key: blobLocation,
          Body: video,
        },
      });
      await upload.done();
    } catch (e) {
      console.error("Failed to upload video");
      console.error(video);
      console.error(blobLocation);
      console.error(videoInfo);
      console.error(e);
      throw e;
    }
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
            videoId: videoDB?.id,
          },
        }),
      },
    );

    blobUpdate = await blobUpdate.json();
    logger.info("Blob location updated in database", parse(blobUpdate));

    logger.info("Video imported successfully");
    metadata.set("progress", 1);
  },
});
