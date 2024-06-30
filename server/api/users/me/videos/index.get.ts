import {serverSupabaseUser} from "#supabase/server";

export default defineEventHandler(async (event) => {
  const user = await serverSupabaseUser(event);

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  const videos: any = useDrizzle().select().from(tables.videos).where(eq(tables.videos.user, user.id));

  for (let i = 0; i < videos.length; i++) {
    videos[i].uploadedTo = JSON.parse(videos[i].uploadedTo);
  }

  return videos;
});
