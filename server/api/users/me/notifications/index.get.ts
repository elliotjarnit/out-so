import {getUser} from "~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const query = getQuery(event)

  return prisma.notification.findMany({
    take: Math.min((query?.limit as number) || 10, 100),
    skip: query?.offset as number || 0,
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
});
