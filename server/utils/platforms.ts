
export async function getVideoCount(provider: any) {
  const token = await getAccessToken(provider.id.toString())
  try {
    switch (provider.type) {
      case "YOUTUBE": {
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
        let videosData: any = await videosRes.json()
        let videoCount = videosData.items.length

        while (videosData.nextPageToken) {
          const nextPageRes = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${playlistId}&maxResults=50&pageToken=${videosData.nextPageToken}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          videosData = await nextPageRes.json()
          videoCount += videosData.items.length
        }

        return videoCount
      }
      case "TIKTOK": {
        const videosRes = await fetch(`https://open.tiktokapis.com/v2/video/list?fields=id`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            max_count: 20
          })
        });
        let videosData: any = await videosRes.json()
        let videoCount = videosData.data.length

        while (videosData.has_more) {
          const nextPageRes = await fetch(`https://open.tiktokapis.com/v2/video/list?fields=id`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              max_count: 20,
              cursor: videosData.cursor
            })
          });
          videosData = await nextPageRes.json()
          videoCount += videosData.data.length
        }

        return videoCount
      }
    }
  } catch (e) {
    console.error(e)
    return 0;
  }
}
