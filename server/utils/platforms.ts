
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
        const videosRes = await fetch(`https://open.tiktokapis.com/v2/user/info?fields=video_count`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const videosData: any = await videosRes.json()
        console.log(videosData)

        return videosData?.data?.user?.video_count || 0
      }
    }
  } catch (e) {
    console.error(e)
    return 0;
  }
}
