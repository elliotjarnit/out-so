export async function getVideoCount(provider: any) {
  if (provider.videoCountUpdatedAt && new Date(provider.videoCountUpdatedAt).getTime() <= Date.now() - 86400000) {
    return provider.videoCount;
  }
  try {
    const token = await getAccessToken(provider.id.toString())
    switch (provider.type) {
      case "YOUTUBE": {
        const channelRes = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${provider.platformId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const channelData: any = await channelRes.json()

        await prisma.provider.update({
          where: {
            id: provider.id
          },
          data: {
            videoCountUpdatedAt: new Date(),
            videoCount: parseInt(channelData?.items[0]?.statistics?.videoCount) || 0,
            followerCountUpdatedAt: new Date(),
            followerCount: parseInt(channelData?.items[0]?.statistics?.subscriberCount) || 0
          }
        })

        return parseInt(channelData?.items[0]?.statistics?.videoCount) || 0
      }
      case "TIKTOK": {
        const videosRes = await fetch(`https://open.tiktokapis.com/v2/user/info/?fields=video_count`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const videosData: any = await videosRes.json()

        await prisma.provider.update({
          where: {
            id: provider.id
          },
          data: {
            videoCountUpdatedAt: new Date(),
            videoCount: videosData?.data?.user?.video_count || 0
          }
        })

        return videosData?.data?.user?.video_count || 0
      }
      case "INSTAGRAM": {
        const mediaRes = await fetch(`https://graph.instagram.com/me?fields=media_count`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const mediaData: any = await mediaRes.json()

        await prisma.provider.update({
          where: {
            id: provider.id
          },
          data: {
            videoCountUpdatedAt: new Date(),
            videoCount: mediaData?.media_count || 0
          }
        })

        return mediaData?.media_count || 0
      }
    }
  } catch (e) {
    console.error(e)
    return 0;
  }
}

export async function getFollowCount(provider: any) {
  if (provider.followCountUpdatedAt && new Date(provider.followCountUpdatedAt).getTime() <= Date.now() - 86400000) {
    return provider.followCount;
  }

  try {
    const token = await getAccessToken(provider.id.toString())
    switch (provider.type) {
      case "YOUTUBE": {
        const channelRes = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${provider.platformId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const channelData: any = await channelRes.json()

        await prisma.provider.update({
          where: {
            id: provider.id
          },
          data: {
            followerCountUpdatedAt: new Date(),
            followerCount: parseInt(channelData?.items[0]?.statistics?.subscriberCount) || 0,
            videoCountUpdatedAt: new Date(),
            videoCount: parseInt(channelData?.items[0]?.statistics?.videoCount) || 0
          }
        })

        return parseInt(channelData?.items[0]?.statistics?.subscriberCount) || 0
      }
      case "TIKTOK": {
        const userRes = await fetch(`https://open.tiktokapis.com/v2/user/info/?fields=follower_count`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const userData: any = await userRes.json()

        await prisma.provider.update({
          where: {
            id: provider.id
          },
          data: {
            followerCountUpdatedAt: new Date(),
            followerCount: userData?.data?.user?.follower_count || 0
          }
        })

        return userData?.data?.user?.follower_count || 0
      }
      case "INSTAGRAM": {
        const userRes = await fetch(`https://graph.instagram.com/me?fields=followers_count`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const userData: any = await userRes.json()

        await prisma.provider.update({
          where: {
            id: provider.id
          },
          data: {
            followerCountUpdatedAt: new Date(),
            followerCount: userData?.followers_count || 0
          }
        })

        return userData?.followers_count || 0
      }
    }
  } catch (e) {
    console.error(e)
    return 0;
  }
}
