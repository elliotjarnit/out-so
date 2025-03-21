export default defineEventHandler(async (event) => {
  const user = await getUser(event);

    return prisma.notification.count({
        where: {
            userId: user.id,
            read: false,
        },
    });
});
