import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function removeExistingIds(ids: string[]) {
  const videoExistsQuery = await prisma.video.findMany({
    where: {
      uploadedTo: {
        path: ['$[*].platformId'],
        array_contains: [...ids]
      }
    }
  });

  const existingIds: any[] = []

  // If there are any existing videos, add their platformIds to the 'existingIds' array
  videoExistsQuery.forEach((video: any) => {
    (video.uploadedTo).forEach((platform: any) => {
      if (ids.includes(platform.platformId) && !existingIds.includes(platform.platformId)) {
        existingIds.push(platform.platformId)
      }
    })
  })

  return ids.filter(id => !existingIds.includes(id));
}
