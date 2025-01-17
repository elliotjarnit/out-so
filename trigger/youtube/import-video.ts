import { task, logger, metadata } from "@trigger.dev/sdk/v3";
import { Upload } from "@aws-sdk/lib-storage";
import { parse, refreshTokenFromProvider, prisma, S3, ytdl } from "../utils";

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
    videoDetails: {
      id: string;
      title: string;
      description: string;
      thumbnail: string;
      tags: string[];
      shortForm: boolean;
      url: string;
    };
    user: number;
    accessToken: string;
  }) => {
    metadata.set("progress", 0);
    logger.info("Importing video " + payload.videoDetails.id);

    const url = `https://www.youtube.com/watch?v=${payload.videoDetails.id}`;
    const tokenData = await refreshTokenFromProvider(payload.providerId);

    try {
      metadata.set("stage", 0);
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
        },
      });
      logger.info("Video created in database", parse(videoDB));
      metadata.set("videoId", videoDB.id);
      metadata.set("stage", 1);

      logger.info("Downloading video");
      const { readStream: video } = ytdl.execStream([
        url,
        "--add-headers",
        `Authorization:"${tokenData?.token_type} ${tokenData?.access_token}"`,
        "--proxy",
        process.env.PROXY_ENDPOINT,
      ]);
      logger.info("Video downloaded successfully");

      metadata.set("stage", 2);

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
      metadata.set("stage", 3);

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
      metadata.set("stage", 4);
    } catch (e) {
      logger.error("Failed to import video. Reverting...");
      const stage = metadata.get("stage") as number;
      const videoId = metadata.get("videoId") as number;
      if (stage > 1) {
        await prisma.video.delete({
          where: {
            id: videoId,
            userId: payload.user,
          },
        });
      }
      throw e;
    }

    logger.info("Video imported successfully");
    metadata.set("progress", 1);
  },
});
