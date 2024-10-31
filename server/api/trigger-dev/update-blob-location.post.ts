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

  return prisma.video.update({
    where: {
      id: body?.payload?.videoId
    },
    data: {
      blobLocation: body?.payload?.blobLocation
    }
  });
});
