import { task, metadata } from "@trigger.dev/sdk/v3";
import { google } from "googleapis";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { refreshToken, prisma, S3, decryptToken } from "~/trigger/utils";

export const youtubeUploadTask = task({
  id: "youtube-upload",
  queue: {
    concurrencyLimit: 10,
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    providerId: string;
    videoId: string;
    user: string;
    videoInfo: {
      title: string;
      description: string;
      thumbnailURL: string;
      tags?: string[];
      privacy: PrivacyStatusYoutube;
    };
  }) => {
    metadata.set("progress", 0);
    const provider = await prisma.provider.findUnique({
      where: {
        id: payload.providerId,
      },
    });

    if (!provider) {
      throw new Error("Provider not found");
    }

    const tokenData = await refreshToken("YOUTUBE", await decryptToken(provider.refreshToken));

    if (!tokenData) {
      throw new Error("Failed to refresh token");
    }

    const oauth2Client = new google.auth.OAuth2(
      "224277048314-i797n4jb657dqahih6ldnmp37llsnqug.apps.googleusercontent.com",
      process.env.YOUTUBE_SECRET ?? "",
      process.env.BASE_URL + "/link/done",
    );
    oauth2Client.setCredentials(tokenData);

    const youtube = google.youtube({
      version: "v3",
      auth: oauth2Client,
    });

    const blobLocation = `${payload.user}/${payload.videoId}.mp4`;

    const command = new GetObjectCommand({
      Bucket: process.env.CF_BUCKET ?? "out-videos",
      Key: blobLocation,
    });

    const response = await S3.send(command);

    metadata.set("progress", 1);
    const ytVid = await youtube.videos.insert({
      part: ["snippet", "status"],
      requestBody: {
        snippet: {
          title: payload.videoInfo.title,
          description: payload.videoInfo.description,
          tags: payload.videoInfo.tags,
          defaultLanguage: "en",
          thumbnails: {
            default: {
              url: payload.videoInfo.thumbnailURL,
            },
          },
        },
        status: {
          privacyStatus: payload.videoInfo.privacy.toLowerCase(),
          selfDeclaredMadeForKids: false,
        },
      },
      media: {
        body: response.Body,
      },
    });

    return await prisma.video.update({
      where: {
        id: payload.videoId,
      },
      data: {
        remoteLocations: {
          create: {
            platformId: ytVid.data.id as string,
            user: {
              connect: {
                id: payload.user,
              },
            },
            provider: {
              connect: {
                id: payload.providerId,
              },
            },
            link: `https://www.youtube.com/watch?v=${ytVid.data.id}`,
            title: payload.videoInfo.title,
            description: payload.videoInfo.description,
            thumbnail: payload.videoInfo.thumbnailURL,
            privacyStatus: payload.videoInfo.privacy,
            tags: payload.videoInfo.tags || [],
            form: "LONG",
            extraData: {},
            isOriginalLocation: false,
            wasImported: false,
            originallyUploadedAt: new Date(),
          },
        },
      },
    });
  },
});
