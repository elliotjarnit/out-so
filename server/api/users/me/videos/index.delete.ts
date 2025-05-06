import { prisma } from '~/server/utils/prisma';

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const body = await readBody(event);
  const ids = body?.ids;

  if (!Array.isArray(ids) || ids.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'No video ids provided',
    });
  }

  // Only delete videos belonging to the user
  const deleted = await prisma.video.deleteMany({
    where: {
      id: { in: ids },
      userId: user.id,
    },
  });

  return {
    success: true,
    count: deleted.count,
  };
}); 