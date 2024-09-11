import {providers, videos} from "~/server/database/schema";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (body?.trigger_secret != process.env.TRIGGER_SECRET) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  const uploadedToId = body?.payload?.uploadedTo[0].platformId
  const videoExistsQuery = await useDrizzle().select().from(videos).where(sql`EXISTS (SELECT 1 FROM json_each(videos.uploadedTo) WHERE value ->> "$.platformId" = ${uploadedToId})`).all()

  if (videoExistsQuery?.length > 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Video already exists',
    });
  }

  const providerId = body?.payload?.uploadedTo[0].id
  const provList = await useDrizzle().select().from(providers).where(eq(providers.id, providerId)).all();

  if (provList.length == 0) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Provider not found',
    });
  }

  // Add picture
  body.payload.uploadedTo[0].picture = provList[0].data.picture

  return useDrizzle().insert(videos).values({
    userId: body?.payload?.user,
    title: body?.payload?.title,
    description: body?.payload?.description,
    thumbnail: body?.payload?.thumbnail,
    uploadedTo: body?.payload?.uploadedTo
  }).returning();
});
