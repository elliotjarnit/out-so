import type {Prisma} from "@prisma/client";
import { PrismaClient} from "@prisma/client";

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

  const existingIds: string[] = []

  // If there are any existing videos, add their platformIds to the 'existingIds' array
  videoExistsQuery.forEach((video: Prisma.VideoSelect) => {
    (video.uploadedTo).forEach((platform: typeof video.uploadedTo) => {
      if (ids.includes(platform.platformId) && !existingIds.includes(platform.platformId)) {
        existingIds.push(platform.platformId)
      }
    })
  })

  return ids.filter(id => !existingIds.includes(id));
}
