// Start importing videos from platform
import {youtubeImportTask} from "~/trigger/youtube/import";

export default defineEventHandler(async (event) => {
  const user = event.context.user;
  const body = await readBody(event);

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  if (!body?.id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'ID is required',
    });
  }

  const providerQuery = await useDrizzle().select().from(tables.providers).where(eq(tables.providers.id, body.id))

  if (providerQuery.length === 0) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Provider not found',
    });
  }

  const provider = providerQuery[0]

  if (provider.userId !== user?.id) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Forbidden',
    });
  }

  const token = await getAccessToken(provider.id.toString())

  switch (provider.type) {
    case "youtube":
      const videoPlaylistRes = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${provider.platformId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const videoPlaylistData: any = await videoPlaylistRes.json()
      const playlistId = videoPlaylistData?.items[0]?.contentDetails?.relatedPlaylists?.uploads

      const videosRes = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${playlistId}&maxResults=50`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const videosData: any = await videosRes.json()

      while (videosData.nextPageToken) {
        const nextPageRes = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${playlistId}&maxResults=50&pageToken=${videosData.nextPageToken}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const nextPageData: any = await nextPageRes.json()
        videosData.items.push(...nextPageData.items)
        videosData.nextPageToken = nextPageData.nextPageToken
      }

      return {
        statusCode: 200,
        body: videosData
      }

      return await youtubeImportTask.trigger({
        ids: videosData.items.map((item: any) => item.snippet.resourceId.videoId),
        user: user?.id ?? '',
        providerId: provider.id.toString()
      }, {
        tags: [`user:${user?.id}`, `provider:${provider.id}`]
      })
  }
})
