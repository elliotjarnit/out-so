import type { Prisma } from "@prisma/client";

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const query = getQuery(event);

  const provList = await prisma.provider.findMany({
    where: {
      userId: user.id,
    },
  });

  for (let i = 0; i < provList.length; i++) {
    if (query.videoCount === "true") {
      (provList[i].data as Prisma.JsonObject).videoCount = await getVideoCount(
        provList[i],
      );
    }

    // Tiktok requires fetching creator info on upload
    if (query.reupload && provList[i].type === 'TIKTOK') {
      const token = await getAccessToken(provList[i].id);
      const creatorInfoQuery = await fetch('https://open.tiktokapis.com/v2/post/publish/creator_info/query/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })
      const creatorInfo = await creatorInfoQuery.json();

      provList[i].p
    }
  }

  return provList;
});
