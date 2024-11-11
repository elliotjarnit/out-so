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
  videoExistsQuery.forEach((video) => {
    ((video?.uploadedTo ?? []) as Prisma.JsonArray).forEach((platform) => {
      const platformId = (platform as any)?.platformId;
      if (ids.includes(platformId) && !existingIds.includes(platformId)) {
        existingIds.push(platformId)
      }
    })
  })

  return ids.filter(id => !existingIds.includes(id));
}

export function parse(object: any) {
  return JSON.parse(JSON.stringify(object));
}
