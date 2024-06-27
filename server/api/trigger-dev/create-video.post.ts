import {videos} from "~/server/database/schema";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  return body;

  if (body?.trigger_secret != process.env.TRIGGER_SECRET) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  return useDrizzle().insert(videos).values({
    user: body?.payload?.user,
    title: body?.payload?.title,
    description: body?.payload?.description,
    thumbnail: body?.payload?.thumbnail,
    uploadedTo: JSON.stringify(body?.payload?.uploadedTo),
    created: Date.now(),
    updated: Date.now()
  }).returning();
});
