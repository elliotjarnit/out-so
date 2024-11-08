import type { Prisma } from '@prisma/client';
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient();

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
  const videoExistsQuery = await prisma.video.findMany({
    where: {
      uploadedTo: {
        path: ['$[*].platformId'],
        array_contains: [...ids]
      }
    }
  });

  const existingIds: string[] = []

  // If there are any existing videos, add their platformIds to the 'existingIds' array
  videoExistsQuery.forEach((video: Prisma.VideoSelect) => {
    (video.uploadedTo).forEach((platform: typeof video.uploadedTo) => {
      if (ids.includes(platform.platformId) && !existingIds.includes(platform.platformId)) {
        existingIds.push(platform.platformId)
      }
    })
  })

  return existingIds;
});
