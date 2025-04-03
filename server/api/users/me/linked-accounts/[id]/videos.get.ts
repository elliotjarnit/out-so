export default defineEventHandler(async (event) => {
    const user = await getUser(event);
    const providerId = getRouterParam(event, "id");

    if (!providerId) {
        throw createError({
            statusCode: 400,
            statusMessage: "Invalid provider ID",
        });
    }

    const provider = await prisma.provider.findFirst({
        where: {
            userId: user.id,
            id: parseInt(providerId),
        },
    });

    if (!provider) {
        throw createError({
            statusCode: 404,
            statusMessage: "Provider not found",
        });
    }

    const token = await getAccessToken(provider.id.toString());

    switch (provider.type) {
        case "YOUTUBE":
            const videoPlaylistRes = await fetch(
                `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${provider.platformId}`,
                {
                    headers: {
                    Authorization: `Bearer ${token}`,
                    },
                },
            );
            const videoPlaylistData: any = await videoPlaylistRes.json();
            const playlistId = videoPlaylistData?.items[0]?.contentDetails?.relatedPlaylists?.uploads;
        
            const videosRes = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?fields=items(snippet(resourceId(videoId),title,thumbnails),status(privacyStatus)),nextPageToken&part=snippet,status&playlistId=${playlistId}&maxResults=50`,
                {
                    headers: {
                    Authorization: `Bearer ${token}`,
                    },
                },
            );
            const ytVideosData: any = await videosRes.json();

            while (ytVideosData.nextPageToken) {
                const nextPageRes = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?fields=items(snippet(resourceId(videoId),title,thumbnails),status(privacyStatus)),nextPageToken&part=snippet,status&playlistId=${playlistId}&maxResults=50&pageToken=${ytVideosData.nextPageToken}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                const nextPageData: any = await nextPageRes.json();
                ytVideosData.items.push(...nextPageData.items);
                ytVideosData.nextPageToken = nextPageData.nextPageToken;
            }

            const filteredVideos = ytVideosData.items.filter((video: any) => video.status.privacyStatus === "public");

            return filteredVideos.map((video: any) => ({
                id: video.snippet.resourceId.videoId,
                title: video.snippet.title,
                providerPicture: (provider.data as any)?.picture,
                type: "YOUTUBE",
            }));
        case "TIKTOK":
            const videosReq = await fetch(
            `https://open.tiktokapis.com/v2/video/list/?fields=id,title,video_description,cover_image_url,share_url`,
            {
                method: "POST",
                headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                max_count: 20,
                }),
            },
            );

            const ttVideosData: any = await videosReq.json();

            const videos = ttVideosData.data.videos;

            while (ttVideosData.data.has_more) {
                const nextVideosReq = await fetch(
                    `https://open.tiktokapis.com/v2/video/list/?fields=id,title,video_description,cover_image_url,share_url`,
                    {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        max_count: 20,
                        cursor: ttVideosData.data.cursor,
                    }),
                    },
                );

                const nextVideosData: any = await nextVideosReq.json();
                videos.push(...nextVideosData.data.videos);
                ttVideosData.data = nextVideosData.data;
            }

            return videos.map((video: any) => ({
                id: video.id,
                title: video.title,
                providerPicture: (provider.data as any)?.picture,
                type: "TIKTOK"
            }));
    }
});