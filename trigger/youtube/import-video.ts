import { task, logger, metadata } from "@trigger.dev/sdk/v3";
import { Upload } from "@aws-sdk/lib-storage";
import { parse, refreshTokenFromProvider, prisma, S3, getVideo } from "../utils";

export const youtubeVideoImportTask = task({
  id: "youtube-import-video",
  queue: {
    concurrencyLimit: 5,
  },
  retry: {
    maxAttempts: 3,
  },
  maxDuration: 1200, // 20 minutes
  run: async (payload: {
    providerId: string;
    providerPicture: string;
    videoDetails: {
      id: string;
      title: string;
      description: string;
      thumbnail: string;
      tags: string[];
      shortForm: boolean;
      url: string;
      privacyStatus: PrivacyStatusYoutube;
      uploadTime: Date;
    };
    user: string;
  }) => {
    metadata.set("progress", 0);
    logger.info("Importing video " + payload.videoDetails.id);

    const url = `https://www.youtube.com/watch?v=${payload.videoDetails.id}`;
    const tokenData = await refreshTokenFromProvider(payload.providerId);

    try {
      metadata.set("stage", 0);
      logger.info("Downloading video");
      const video = await getVideo(url);
      if (!video) {
        throw new Error("Failed to download video");
      }
      logger.info("Video downloaded successfully");

      metadata.set("stage", 1);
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
          remoteLocations: {
            create: {
              platformId: payload.videoDetails.id,
              user: {
                connect: {
                  id: payload.user,
                },
              },
              provider: {
                connect: {
                  id: payload.providerId
                }
              },
              link: url,
              title: payload.videoDetails.title,
              description: payload.videoDetails.description,
              thumbnail: payload.videoDetails.thumbnail,
              privacyStatus: payload.videoDetails.privacyStatus,
              tags: payload.videoDetails.tags,
              form: payload.videoDetails.shortForm ? "SHORT" : "LONG",
              extraData: {},
              isOriginalLocation: true,
              wasImported: true,
              originallyUploadedAt: payload.videoDetails.uploadTime,
              lastSynced: new Date(),
              lastPushedToRemote: null
            }
          }
        },
      });
      logger.info("Video created in database", parse(videoDB));
      metadata.set("videoId", videoDB.id);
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
      const videoId = metadata.get("videoId") as string;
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
