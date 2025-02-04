import { task, logger, metadata } from "@trigger.dev/sdk/v3";
import { Upload } from "@aws-sdk/lib-storage";
import { prisma, S3, uploadImage, ytdl } from "../utils";

export const tiktokVideoImportTask = task({
  id: "tiktok-import-video",
  queue: {
    concurrencyLimit: 10,
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    providerId: number;
    providerPicture: string;
    videoDetails: {
      id: string;
      title: string;
      description: string;
      thumbnail: string;
      url: string;
    };
    user: number;
    accessToken: string;
  }) => {
    metadata.set("progress", 0);
    logger.info("Importing video " + payload.videoDetails.id);

    const thumbnail = await uploadImage(payload.videoDetails.thumbnail, payload.user);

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
        thumbnail: thumbnail,
        tags: ['out.so'],
        form: "SHORT",
        uploadedTo: [
          {
            id: payload.providerId,
            platform: "TIKTOK",
            platformId: payload.videoDetails.id,
            picture: payload.providerPicture,
          },
        ],
        platformIds: [payload.videoDetails.id],
        originalProvider: {
          connect: {
            id: payload.providerId,
          },
        },
      }
    });
    logger.info("Video created in database", videoDB);

    logger.info("Downloading video");
    const { readStream: video } = ytdl.execStream([
      payload.videoDetails.url,
      "--proxy",
      process.env.PROXY_ENDPOINT,
    ]);
    logger.info("Video downloaded");

    logger.info("Uploading blob to video storage");
    const blobLocation = `${payload.user}/${videoDB.id}.mp4`;
    const upload = new Upload({
      client: S3,
      params: {
        Bucket: process.env.CF_BUCKET ?? "out-videos",
        Key: blobLocation,
        Body: video,
      },
    });
    await upload.done();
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
