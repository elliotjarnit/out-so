export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  return prisma.video.findMany({
    where: {
      userId: user.id,
      blobLocation: {
        not: null,
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      remoteLocations: {
        include: {
          provider: true
        }
      }
    }
  });
});
