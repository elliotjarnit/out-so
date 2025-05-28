import { task, logger, metadata } from "@trigger.dev/sdk/v3";
import { Upload } from "@aws-sdk/lib-storage";
import { extractHashtags, getVideo, prisma, removeHashtags, S3, uploadImage } from "../utils";

export const tiktokVideoImportTask = task({
  id: "tiktok-import-video",
  queue: {
    concurrencyLimit: 5,
  },
  retry: {
    maxAttempts: 0,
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
      url: string;
      privacyStatus: PrivacyStatusTikTok;
      uploadTime: Date;
    };
    user: string;
  }) => {
    metadata.set("progress", 0);
    logger.info("Importing video " + payload.videoDetails.id);

    logger.info("Downloading video");
    const video = await getVideo(payload.videoDetails.url);
    if (!video) {
      throw new Error("Failed to download video");
    }
    logger.info("Video downloaded");

    logger.info("Extracting hashtags");
    const description = removeHashtags(payload.videoDetails.description);
    const tags = extractHashtags(payload.videoDetails.description);
    logger.info("Extracted hashtags", {
      tags,
    });

    logger.info("Creating video in database");
    const videoDB = await prisma.video.create({
      data: {
        user: {
          connect: {
            id: payload.user,
          },
        },
        title: payload.videoDetails.title,
        description: description,
        thumbnail: "",
        tags: tags.length > 0 ? tags : ['out.so'],
        form: "SHORT",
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
            link: payload.videoDetails.url,
            title: payload.videoDetails.title,
            description: description,
            thumbnail: "",
            privacyStatus: payload.videoDetails.privacyStatus,
            tags: tags,
            form: "SHORT",
            extraData: {},
            isOriginalLocation: true,
            wasImported: true,
            originallyUploadedAt: payload.videoDetails.uploadTime,
            lastSynced: new Date(),
            lastPushedToRemote: null
          }
        }
      }
    });
    logger.info("Video created in database", videoDB);

    logger.info("Uploading thumbnail");
    const thumbnail = await uploadImage(payload.videoDetails.thumbnail, payload.user, payload.videoDetails.id);
    if (!thumbnail) {
      logger.error("Failed to upload thumbnail");
    } else {
      logger.info("Thumbnail uploaded", {
        thumbnail,
      });
    }

    logger.info("Updating thumbnail in database");
    await prisma.video.update({
      where: {
        id: videoDB.id,
      },
      data: {
        thumbnail,
      },
    });
    logger.info("Thumbnail updated in database");
    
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
