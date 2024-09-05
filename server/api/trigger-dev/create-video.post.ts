import {providers, videos} from "~/server/database/schema";
import {inArray} from "drizzle-orm";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (body?.trigger_secret != process.env.TRIGGER_SECRET) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  const uploadedToId = body?.payload?.uploadedTo[0].id
  const videoExistsQuery = await useDrizzle().select().from(videos).where(sql`EXISTS (SELECT 1 FROM json_each(videos.uploadedTo) WHERE value ->> "$.id" = ${uploadedToId})`).f

  console.log(videoExistsQuery)
  if (videoExistsQuery.length > 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Video already exists',
    });
  }

  const platformData = await useDrizzle().select().from(providers).where(inArray(providers.id, body?.payload?.uploadedTo.map((x: any) => x.id)))
  // Add platform picture
  for (let i = 0; i < body?.payload?.uploadedTo.length; i++) {
    body.payload.uploadedTo[i].picture = platformData.find((x: any) => x.id === body.payload.uploadedTo[i].id).data.picture
  }

  return useDrizzle().insert(videos).values({
    userId: body?.payload?.user,
    title: body?.payload?.title,
    description: body?.payload?.description,
    thumbnail: body?.payload?.thumbnail,
    uploadedTo: body?.payload?.uploadedTo
  }).returning();
});
