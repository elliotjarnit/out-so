import {getUser} from "~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const videos: any = useDrizzle().select().from(tables.videos).where(eq(tables.videos.userId, user.id));

  for (let i = 0; i < videos.length; i++) {
    videos[i].uploadedTo = JSON.parse(videos[i].uploadedTo);
  }

  return videos;
});
