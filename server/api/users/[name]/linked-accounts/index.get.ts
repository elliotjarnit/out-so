import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient();

export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, 'name')

  if (!name) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid username'
    });
  }

  const user = await prisma.user.findFirst({
    where: {
      username: name
    }
  });

  if (!user) {
    throw createError({
      statusCode: 404,
      statusMessage: 'User not found'
    });
  }

  return prisma.provider.findMany({
    where: {
      userId: user.id
    },
    select: {
      id: true,
      type: true,
      userId: true,
      platformId: true,
      data: true
    }
  });
});
