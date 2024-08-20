import {providers} from "~/server/database/schema";

export default defineEventHandler(async (event) => {
  const user = event.context.user;
  const query = getQuery(event)
  console.log(query)

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  const provList: any = await useDrizzle().select().from(providers).where(eq(providers.userId, user.id)).all();

  // Add to videoCount to the query to get the video count for each provider
  if (query.videoCount === 'true') {
    for (let i = 0; i < provList.length; i++) {
      provList[i].videoCount = await getVideoCount(provList[i]);
    }
  }

  return provList;
});
