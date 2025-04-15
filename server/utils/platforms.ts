
export async function getVideoCount(provider: any) {
  try {
    const token = await getAccessToken(provider.id.toString())
    switch (provider.type) {
      case "YOUTUBE": {
        const videoPlaylistRes = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${provider.platformId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const videoPlaylistData: any = await videoPlaylistRes.json()
        const playlistId = videoPlaylistData?.items[0]?.contentDetails?.relatedPlaylists?.uploads

        const videosRes = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?fields=items(status(privacyStatus))&part=status&playlistId=${playlistId}&maxResults=50`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        let videosData: any = await videosRes.json()

        while (videosData.nextPageToken) {
          const nextPageRes = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?fields=items(status(privacyStatus))&part=status&playlistId=${playlistId}&maxResults=50&pageToken=${videosData.nextPageToken}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          videosData = await nextPageRes.json()
        }

        const publicVideos = videosData.items.filter((video: any) => video.status.privacyStatus === "public")

        return publicVideos.length
      }
      case "TIKTOK": {
        const videosRes = await fetch(`https://open.tiktokapis.com/v2/user/info/?fields=video_count`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const videosData: any = await videosRes.json()

        return videosData?.data?.user?.video_count || 0
      }
    }
  } catch (e) {
    console.error(e)
    return 0;
  }
}
