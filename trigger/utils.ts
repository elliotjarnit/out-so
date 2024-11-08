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

  const existingIds = videoExistsQuery.map(video => video.uploadedTo[0].platformId);
  return ids.filter(id => !existingIds.includes(id));
}
