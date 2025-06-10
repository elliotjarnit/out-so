import { task, metadata, logger } from "@trigger.dev/sdk/v3";
import { refreshToken, prisma, decryptToken } from "~/trigger/utils";

export const tiktokUploadTask = task({
  id: "tiktok-upload",
  queue: {
    concurrencyLimit: 20,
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
      tags?: string[];
      privacy: PrivacyStatusTikTok;
      branding: Branding;
      canComment: boolean;
      canDuet: boolean;
      canStitch: boolean;
    };
  }, { ctx }) => {
    metadata.set("progress", 0);
    const provider = await prisma.provider.findUnique({
      where: {
        id: payload.providerId,
      },
    });

    if (!provider) {
      throw new Error("Provider not found");
    }

    logger.info("Making video public for upload", { videoId: payload.videoId });
    // Make video public for upload
    const makePublicResponse = await fetch(`${process.env.API_BASE_URL}/users/me/videos/${payload.videoId}/makePublic`, {
      method: 'POST',
      headers: {
        'Authorization': `Trigger ${process.env.TRIGGER_SECRET}`
      }
    });

    if (!makePublicResponse.ok) {
      throw new Error("Failed to make video public");
    }
    logger.info("Video is now public", { videoId: payload.videoId });

    logger.info("Getting TikTok token for upload", { providerId: payload.providerId });
    const tokenData = await refreshToken("TIKTOK", await decryptToken(provider.refreshToken));

    if (!tokenData) {
      throw new Error("Failed to refresh token");
    }
    logger.info("Token refreshed successfully", { providerId: payload.providerId });

    let videoURL = `${process.env.API_BASE_URL}/videos/${payload.videoId}`
    logger.info("Video URL is " + videoURL);

    const hashtags: string[] = [];
    for (const tag of payload.videoInfo.tags || []) {
      const tagFormatted = tag.replace(/[^a-zA-Z0-9]/g, "").trim();
      if (tag.startsWith("#")) {
        hashtags.push(tagFormatted);
      } else {
        hashtags.push(`#${tagFormatted}`);
      }
    }

    const videoTitle = `${payload.videoInfo.title}${hashtags.length > 0 ? ` ${hashtags.join(" ")}` : ``}`;
    let privacy = "PUBLIC_TO_EVERYONE";
    if (payload.videoInfo.privacy === "PRIVATE") {
      privacy = "SELF_ONLY";
    }
    if (payload.videoInfo.privacy === "MUTUALS") {
      privacy = "MUTUAL_FOLLOW_FRIENDS";
    }
    if (payload.videoInfo.privacy === "FOLLOWERS") {
      privacy = "FOLLOWER_OF_CREATOR";
    }
    

    logger.info("Uploading video to TikTok", { videoId: payload.videoId });
    const videoInit = await fetch('https://open.tiktokapis.com/v2/post/publish/video/init/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenData.access_token}`
      },
      body: JSON.stringify({
        post_info: {
          privacy_level: privacy,
          title: videoTitle,
          disable_duet: !payload.videoInfo.canDuet,
          disable_stitch: !payload.videoInfo.canStitch,
          disable_comment: !payload.videoInfo.canComment,
          video_cover_timestamp_ms: 1,
          brand_content_toggle: payload.videoInfo.branding === "BRANDED",
          brand_organic_toggle: payload.videoInfo.branding === "ORGANIC",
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

    if (payload.videoInfo.privacy !== "PUBLIC") {
      logger.info("Skipping video status check as video is not public")
      metadata.set("progress", 1);
      return;
    }

    let uploaded = false;
    let uploadId;
    return new Promise((resolve, reject) => {
      let interval = setInterval(async () => {
        logger.info("Checking video status");
        const videoStatus = await fetch(`https://open.tiktokapis.com/v2/post/publish/status/fetch/`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${tokenData.access_token}`,
            'Content-Type': 'application/json; charset=UTF-8',
          },
          body: JSON.stringify({
            publish_id: videoInitData.data.publish_id
          })
        });

        if (!videoStatus.ok) {
          console.error(await videoStatus.json());
          throw new Error("Failed to check video status");
        }

        const videoStatusData: any = await videoStatus.json();

        if (videoStatusData.data.status === 'PUBLISH_COMPLETE' && videoStatusData.data.publicaly_available_post_id) {
          logger.info("Video uploaded successfully");
          uploaded = true;
          uploadId = videoStatusData.data.upload_id;
          clearInterval(interval);
          metadata.set("progress", 1);
          const video = await prisma.video.update({
            where: {
              id: payload.videoId,
            },
            data: {
              remoteLocations: {
                create: {
                  platformId: videoStatusData.data.publicaly_available_post_id[0],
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
                  link: `https://www.tiktok.com/@${videoStatusData.data.author_username}/video/${videoStatusData.data.publicaly_available_post_id[0]}`,
                  title: payload.videoInfo.title,
                  description: payload.videoInfo.title,
                  thumbnail: "",
                  privacyStatus: payload.videoInfo.privacy,
                  tags: payload.videoInfo.tags || [],
                  form: "SHORT",
                  extraData: {},
                  isOriginalLocation: false,
                  wasImported: false,
                  originallyUploadedAt: new Date(),
                },
              },
            },
          });
          resolve(video);
        } else if (videoStatusData.status === 'FAILED') {
          throw new Error(videoStatusData.error.message);
        }
      }, 10000);
    })
  },
});
