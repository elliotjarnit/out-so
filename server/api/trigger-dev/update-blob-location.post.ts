import {videos} from "~/server/database/schema";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (body?.trigger_secret != process.env.TRIGGER_SECRET) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  return useDrizzle().update(videos).set({
    blobLocation: body?.payload?.blobLocation,
    updated: Date.now()
  }).where(eq(videos.id, body?.payload?.videoId)).returning();
});
