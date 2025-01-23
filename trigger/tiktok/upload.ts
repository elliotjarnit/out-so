import { task, metadata, logger } from "@trigger.dev/sdk/v3";
import { refreshToken, prisma } from "~/trigger/utils";

export const tiktokUploadTask = task({
  id: "tiktok-upload",
  queue: {
    concurrencyLimit: 10,
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    providerId: string;
    videoId: string;
    user: number;
    videoInfo: {
      title: string;
      description: string;
      thumbnailURL: string;
      tags?: string[];
    };
  }) => {
    metadata.set("progress", 0);
    const provider = await prisma.provider.findUnique({
      where: {
        id: parseInt(payload.providerId),
      },
    });

    if (!provider) {
      throw new Error("Provider not found");
    }

    const tokenData = await refreshToken("TIKTOK", provider.refreshToken);

    if (!tokenData) {
      throw new Error("Failed to refresh token");
    }

    const videoURL = `https://videos.out.so/${payload.user}/${payload.videoId}.mp4`;
    logger.info("Video URL is " + videoURL);

    logger.info("Uploading video to TikTok");
    const videoInit = await fetch('https://open.tiktokapis.com/v2/post/publish/video/init/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenData.access_token}`
      },
      body: JSON.stringify({
        post_info: {
          privacy_level: "PUBLIC_TO_EVERYONE",
          title: payload.videoInfo.title,
          disable_duet: false,
          disable_stitch: false,
          disable_comment: false,
          video_cover_timestamp_ms: 1,
          brand_content_toggle: false,
          brand_organic_toggle: false,
          is_aigc: false
        },
        source_info: {
          source: "PULL_FROM_URL",
          video_url: videoURL
        }
      })
    })

    if (!videoInit.ok) {
      console.error(await videoInit.json());
      throw new Error("Failed to init video upload");
    }

    const videoInitData = await videoInit.json();

    if (videoInitData.error.code && videoInitData.error.code !== 'ok') {
      throw new Error(videoInitData.error.message);
    }

    metadata.set("progress", 1);
    return videoInitData;
    // return await prisma.video.update({
    //   where: {
    //     id: parseInt(payload.videoId),
    //   },
    //   data: {
    //     uploadedTo: {
    //       push: {
    //         id: parseInt(payload.providerId),
    //         platform: "YOUTUBE",
    //         platformId: ytVid.data.id as string,
    //         // @ts-expect-error Prisma doesn't know the Json structure
    //         picture: provider.data.picture,
    //       },
    //     },
    //     platformIds: {
    //       push: ytVid.data.id as string,
    //     },
    //   },
    // });
  },
});
