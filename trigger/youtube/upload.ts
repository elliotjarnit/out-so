import { task } from "@trigger.dev/sdk/v3";
import { google } from "googleapis";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { metadata } from "@trigger.dev/sdk/dist/esm/v3";

const S3 = new S3Client({
  region: "auto",
  endpoint: `https://0e3f711f1998a9ce7b9e3467d088988f.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.AWS_KEY ?? "",
    secretAccessKey: process.env.AWS_SECRET ?? "",
  },
});

export const youtubeUploadTask = task({
  id: "youtube-upload",
  queue: {
    concurrencyLimit: 1,
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    providerId: string;
    providerAuth: {
      access_token: string;
      refresh_token: string;
    };
    videoId: string;
    user: number;
  }) => {
    await metadata.set("progress", 0);
    const oauth2Client = new google.auth.OAuth2(
      "224277048314-i797n4jb657dqahih6ldnmp37llsnqug.apps.googleusercontent.com",
      process.env.YOUTUBE_SECRET ?? "",
      process.env.BASE_URL + "/link/done",
    );
    oauth2Client.setCredentials(payload.providerAuth);

    const youtube = google.youtube({
      version: "v3",
      auth: oauth2Client,
    });

    const blobLocation = `${payload.user}/${payload.videoId}.mp4`;

    const command = new GetObjectCommand({
      Bucket: process.env.CF_BUCKET ?? "nuxt-blob",
      Key: blobLocation,
    });

    const response = await S3.send(command);

    await metadata.set("progress", 1);
    return await youtube.videos.insert({
      part: ["snippet", "status"],
      requestBody: {
        snippet: {
          title: "New video",
          description: "New video description",
        },
        status: {
          privacyStatus: "public",
        },
      },
      media: {
        body: response.Body,
      },
    });
  },
});
