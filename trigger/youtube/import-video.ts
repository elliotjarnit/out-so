import { task, logger, metadata } from "@trigger.dev/sdk/v3";
import { S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { parse, refreshTokenFromProvider } from "../utils";
import { platform } from "node:os";
// @ts-expect-error Package is not typed
import { BcDLP } from "bc-dlp";
import { PrismaClient } from "@prisma/client";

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

const prisma = new PrismaClient();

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
    providerPicture: string;
    videoId: string;
    videoDetails: {
      title: string;
      description: string;
      thumbnail: string;
      tags: string[];
      shortForm: boolean;
    };
    user: number;
    accessToken: string;
  }) => {
    metadata.set("progress", 0);
    logger.info("Importing video " + payload.videoId);

    const url = `https://www.youtube.com/watch?v=${payload.videoId}`;
    const tokenData = await refreshTokenFromProvider(payload.providerId);

    logger.info("Creating video in database");
    const videoDB = await prisma.video.create({
      data: {
        user: {
          connect: {
            id: payload.user,
          },
        },
        title: payload.videoDetails.title,
        description: payload.videoDetails.description,
        thumbnail: payload.videoDetails.thumbnail,
        tags: payload.videoDetails.tags,
        form: payload.videoDetails.shortForm ? "SHORT" : "LONG",
        uploadedTo: [
          {
            id: payload.providerId,
            platform: "YOUTUBE",
            platformId: payload.videoId,
            picture: payload.providerPicture,
          },
        ],
        platformIds: [payload.videoId],
        originalProvider: {
          connect: {
            id: payload.providerId,
          },
        },
      }
    });
    logger.info("Video created in database", parse(videoDB));

    logger.info("Downloading video");
    const { readStream: video } = ytdl.execStream([
      url,
      "--add-headers",
      `Authorization:"${tokenData?.token_type} ${tokenData?.access_token}"`,
    ]);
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
      console.error(e);
      throw e;
    }
    logger.info("Blob uploaded", {
      blobLocation,
    });

    logger.info("Updating blob location in database");
    await prisma.video.update({
      where: {
        id: videoDB.id,
      },
      data: {
        blobLocation,
      },
    });
    logger.info("Blob location updated in database");

    logger.info("Video imported successfully");
    metadata.set("progress", 1);
  },
});
