import ytdl from "@distube/ytdl-core";
import { task, logger } from "@trigger.dev/sdk/v3";
import {google} from "googleapis";

export const youtubeUploadTask = task({
  id: "youtube-upload",
  queue: {
    concurrencyLimit: 1,
  },
  run: async (payload: {
    providerId: string,
    providerAuth: {
      access_token: string,
      refresh_token: string,
    },
    videoId: string,
    videoBlob: ReadableStream<any>,
    user: string
  }, { ctx }) => {
    const oauth2Client = new google.auth.OAuth2(
      "224277048314-i797n4jb657dqahih6ldnmp37llsnqug.apps.googleusercontent.com",
      process.env.YOUTUBE_SECRET ?? '',
      process.env.NUXT_HUB_PROJECT_URL + "/link/done"
    );
    oauth2Client.setCredentials(payload.providerAuth);

    const youtube = google.youtube({
      version: 'v3',
      auth: oauth2Client,
    });

    // const res = youtube.videos.insert({
    //   part: 'snippet,status',
    //   requestBody: {
    //     snippet: {
    //       title: 'Test video',
    //       description: 'Test video description',
    //     },
    //     status: {
    //       privacyStatus: 'private',
    //     },
    //   },
    //   media: {
    //     body: payload.videoBlob,
    //   },
    // });
  },
});
