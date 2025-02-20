export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, "name");

  if (!name) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid username",
    });
  }

  let user;
  try {
    user = await prisma.user.findFirst({
      where: {
        username: name,
      },
    });
  } catch (error) {
    console.error(error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to fetch user",
    });
  }

  if (!user) {
    throw createError({
      statusCode: 404,
      statusMessage: "User not found",
    });
  }

  return prisma.provider.findMany({
    where: {
      userId: user.id,
    },
    select: {
      id: true,
      type: true,
      userId: true,
      platformId: true,
      data: true,
    },
  });
});
