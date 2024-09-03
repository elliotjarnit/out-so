import {videos} from "~/server/database/schema";
import {inArray} from "drizzle-orm";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (body?.trigger_secret != process.env.TRIGGER_SECRET) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  // Check for video with uploadedTo already containing the videoId
  const videoExistsQuery = await useDrizzle().select().from(videos).where(inArray(videos.uploadedTo, body?.payload?.uploadedTo)).all()

  console.log(videoExistsQuery)
  if (videoExistsQuery.length > 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Video already exists',
    });
  }

  return useDrizzle().insert(videos).values({
    userId: body?.payload?.user,
    title: body?.payload?.title,
    description: body?.payload?.description,
    thumbnail: body?.payload?.thumbnail,
    uploadedTo: body?.payload?.uploadedTo
  }).returning();
});
