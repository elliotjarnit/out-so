import { task, metadata, logger } from "@trigger.dev/sdk/v3";
import { refreshToken, prisma, decryptToken } from "~/trigger/utils";

export const instagramUploadTask = task({
  id: "instagram-upload",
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
      description?: string;
      tags?: string[];
      privacy: PrivacyStatusInstagram;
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

    const tokenData = await refreshToken("INSTAGRAM", await decryptToken(provider.refreshToken));

    if (!tokenData) {
      throw new Error("Failed to refresh token");
    }

    // Format hashtags
    const hashtags: string[] = [];
    for (const tag of payload.videoInfo.tags || []) {
      const tagFormatted = tag.replace(/[^a-zA-Z0-9]/g, "").trim();
      if (tag.startsWith("#")) {
        hashtags.push(tagFormatted);
      } else {
        hashtags.push(`#${tagFormatted}`);
      }
    }

    // Create caption with title and hashtags
    const caption = `${payload.videoInfo.title}${payload.videoInfo.description ? `\n\n${payload.videoInfo.description}` : ""}${hashtags.length > 0 ? `\n\n${hashtags.join(" ")}` : ""}`;

    // Step 1: Create a container
    const createContainerResponse = await fetch(`https://graph.instagram.com/v18.0/${provider.platformId}/media`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        access_token: tokenData.access_token,
        media_type: 'REELS',
        video_url: `${process.env.API_BASE_URL}/videos/${payload.videoId}`,
        caption: caption,
        share_to_feed: payload.videoInfo.privacy === "PUBLIC",
      }),
    });

    if (!createContainerResponse.ok) {
      const errorData = await createContainerResponse.json();
      throw new Error(errorData.error?.message || "Failed to create media container");
    }

    const containerData = await createContainerResponse.json();
    const creationId = containerData.id;
    console.log(creationId)

    // Step 2: Poll for container status
    let isReady = false;
    let attempts = 0;
    const maxAttempts = 30; // 5 minutes maximum (10 seconds * 30 attempts)

    while (!isReady && attempts < maxAttempts) {
      const statusRes = await fetch(`https://graph.instagram.com/${containerData.id}?fields=status_code`, {
        headers: {
            'Authorization': `Bearer ${tokenData.access_token}`
        }
      });
      const statusData = await statusRes.json();
      console.log(statusData)

      if (statusData.status_code === "FINISHED") {
        isReady = true;
      } else if (statusData.status_code === "ERROR") {
        throw new Error("Media container processing failed: " + JSON.stringify(statusData));
      } else {
        // Wait 1 minute before next attempt
        await new Promise(resolve => setTimeout(resolve, 60000));
        attempts++;
      }
    }

    if (!isReady) {
      throw new Error("Media container processing timed out");
    }

    // Step 3: Publish the media
    const publishRes = await fetch(`https://graph.instagram.com/me/media_publish?creation_id=${containerData.id}&access_token=${tokenData.access_token}`, {
      method: "POST"
    });

    if (!publishRes.ok) {
      const errorData = await publishRes.json();
      throw new Error(errorData.error?.message || "Failed to publish media");
    }

    const publishData = await publishRes.json();
    const mediaId = publishData.id;

    // Get the media details to construct the permalink
    const mediaDetailsResponse = await fetch(`https://graph.instagram.com/v18.0/${mediaId}?fields=permalink`, {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
      },
    });

    if (!mediaDetailsResponse.ok) {
      throw new Error("Failed to get media details");
    }

    const mediaDetails = await mediaDetailsResponse.json();

    metadata.set("progress", 1);
    return await prisma.video.update({
      where: {
        id: payload.videoId,
      },
      data: {
        remoteLocations: {
          create: {
            platformId: mediaId,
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
            link: mediaDetails.permalink,
            title: payload.videoInfo.title,
            description: payload.videoInfo.description || "",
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
  },
}); 