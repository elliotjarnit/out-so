import { task, logger, metadata } from "@trigger.dev/sdk/v3";
import { youtubeVideoImportTask } from "~/trigger/youtube/import-video";
import { removeExistingIds } from "~/trigger/utils";

export const youtubeImportTask = task({
  id: "youtube-import-channel",
  queue: {
    concurrencyLimit: 1,
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    providerId: number;
    youtubeChannelId: string;
    user: number;
    accessToken: string;
  }) => {
    metadata.set("progress", 0);
    const videoPlaylistRes = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${payload?.youtubeChannelId}`,
      {
        headers: {
          Authorization: `Bearer ${payload?.accessToken}`,
        },
      },
    );
    const videoPlaylistData: any = await videoPlaylistRes.json();
    const playlistId =
      videoPlaylistData?.items[0]?.contentDetails?.relatedPlaylists?.uploads;

    const videosRes = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,status&playlistId=${playlistId}&maxResults=50`,
      {
        headers: {
          Authorization: `Bearer ${payload?.accessToken}`,
        },
      },
    );
    const videosData: any = await videosRes.json();

    logger.log("Fetched videos", videosData);

    while (videosData.nextPageToken) {
      const nextPageRes = await fetch(
        `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,status&playlistId=${playlistId}&maxResults=50&pageToken=${videosData.nextPageToken}`,
        {
          headers: {
            Authorization: `Bearer ${payload?.accessToken}`,
          },
        },
      );
      const nextPageData: any = await nextPageRes.json();
      videosData.items.push(...nextPageData.items);
      videosData.nextPageToken = nextPageData.nextPageToken;
    }

    // Remove all private videos
    for (let i = 0; i < videosData.items.length; i++) {
      if (videosData.items[i].status.privacyStatus === "private") {
        videosData.items.splice(i, 1);
        i--;
      }
    }

    const ids = videosData.items.map(
      (item: any) => item.snippet.resourceId.videoId,
    );

    const batch = 100;
    for (let i = 0; i < ids.length; i += batch) {
      let batchIds: string[] = ids.slice(i, i + batch);

      batchIds = await removeExistingIds(batchIds);

      if (batchIds.length === 0) {
        continue;
      }

      logger.log("Importing batch " + (i / batch + 1), {
        ids: batchIds,
      });

      await youtubeVideoImportTask.batchTriggerAndWait([
        ...batchIds.map((id: string) => ({
          payload: {
            providerId: payload.providerId,
            videoId: id,
            user: payload.user,
            accessToken: payload.accessToken,
          },
        })),
      ]);
    }

    logger.log("Imported all videos");
    metadata.set("progress", 1);
  },
});
