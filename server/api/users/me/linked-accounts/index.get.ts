import type { Prisma } from "@prisma/client";

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const query = getQuery(event);

  const provList: any = await prisma.provider.findMany({
    where: {
      userId: user.id,
    },
  });

  for (let i = 0; i < provList.length; i++) {
    if (query.include) {
      const include = (query.include as string).split(",");
      for (const inc of include) {
        if (inc === 'imported_videos') {
          provList[i].imported_videos = await prisma.videoRemoteLocation.count({
            where: {
              wasImported: true,
              providerId: provList[i].id,
              userId: user.id,
            }
          })
        }

        if (inc == 'uploaded_videos') {
          provList[i].uploaded_videos = await prisma.videoRemoteLocation.count({
            where: {
              wasImported: false,
              isOriginalLocation: false,
              providerId: provList[i].id,
              userId: user.id,
            }
          })
        }

        if (inc == 'follow_count') {
          provList[i].follow_count = await getFollowCount(
            provList[i],
          );

          if (!provList[i].follow_count) {
            provList[i].follow_count = 0;
          }
        }
      }
      
    }

    if (query.videoCount === "true") {
      (provList[i].data as Prisma.JsonObject).videoCount = await getVideoCount(
        provList[i],
      );

      if (!provList[i].data.videoCount) {
        provList[i].data.videoCount = 0;
      }
    }

    // Tiktok requires fetching creator info on upload
    if (query.reupload && provList[i].type === 'TIKTOK') {
      const token = await getAccessToken(provList[i].id.toString());
      const creatorInfoQuery = await fetch('https://open.tiktokapis.com/v2/post/publish/creator_info/query/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })
      const creatorInfo = await creatorInfoQuery.json();

      if (creatorInfo.error.code && creatorInfo.error.code !== 'ok') continue;

      provList[i].data.name = creatorInfo.data.creator_nickname;

      await prisma.provider.update({
        where: {
          id: provList[i].id
        },
        data: {
          data: provList[i].data
        }
      })

      provList[i].data.permissions = {
        privacy_level_options: creatorInfo.data.privacy_level_options,
        comment_disabled: creatorInfo.data.comment_disabled,
        duet_disabled: creatorInfo.data.duet_disabled,
        stitch_disabled: creatorInfo.data.stitch_disabled,
        max_video_post_duration_sec: creatorInfo.data.max_video_post_duration_sec,
      }
    }
  }

  return provList;
});
