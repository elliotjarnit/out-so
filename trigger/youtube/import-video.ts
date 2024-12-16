import ytdl from "@distube/ytdl-core";
import { task, logger, metadata } from "@trigger.dev/sdk/v3";
import { S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { ip6eui, parse, randomMac } from "../utils";

const S3 = new S3Client({
  region: "auto",
  endpoint: `https://0e3f711f1998a9ce7b9e3467d088988f.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.AWS_KEY ?? "",
    secretAccessKey: process.env.AWS_SECRET ?? "",
  },
});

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

    const prefix = "2001:db8:";
    const ip = ip6eui(prefix, randomMac());

    const agent = ytdl.createAgent(undefined, {
      localAddress: ip,
    });

    const options = {
      // agent,
      requestOptions: {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3",
          Authorization: "Bearer " + payload.accessToken,
        },
      },
    };

    logger.info("Fetching video info");
    const videoInfo = await ytdl.getInfo(payload?.videoId, options);
    logger.info("Video info fetched", JSON.parse(JSON.stringify(videoInfo)));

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
            title: videoInfo.videoDetails.title,
            description: videoInfo.videoDetails.description,
            thumbnail:
              videoInfo.videoDetails.thumbnails[
                videoInfo.videoDetails.thumbnails.length - 1
              ].url,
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
    const video = ytdl(
      `http://www.youtube.com/watch?v=${videoInfo.videoDetails.videoId}`,
      options,
    );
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
      console.error(options);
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
