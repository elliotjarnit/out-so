import {videos} from "~/server/database/schema";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (body?.trigger_secret != process.env.TRIGGER_SECRET) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  const ids: string[] = body?.payload?.ids;

  // Query to get all videos whose uploadedTo column (array of objects) contains an object with the 'platformId' field equal to any of the ids in the 'ids' array
  const videoExistsQuery = await useDrizzle().select().from(videos).where(sql`EXISTS (SELECT 1 FROM json_each(videos.uploadedTo) WHERE value ->> "$.platformId" in ${ids})`).all()

  const existingIds = []

  // If there are any existing videos, add their platformIds to the 'existingIds' array
  videoExistsQuery.forEach((video) => {
    video.uploadedTo.forEach((platform) => {
      if (ids.includes(platform.platformId) && !existingIds.includes(platform.platformId)) {
        existingIds.push(platform.platformId)
      }
    })
  })

  return existingIds;
});
