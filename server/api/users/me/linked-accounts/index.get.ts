import {providers} from "~/server/database/schema";
import {getUser} from "~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const query = getQuery(event)

  const provList: any = await useDrizzle().select().from(providers).where(eq(providers.userId, user.id)).all();

  // Add to videoCount to the query to get the video count for each provider
  if (query.videoCount === 'true') {
    for (let i = 0; i < provList.length; i++) {
      provList[i].data.videoCount = await getVideoCount(provList[i]);
    }
  }

  return provList;
});
