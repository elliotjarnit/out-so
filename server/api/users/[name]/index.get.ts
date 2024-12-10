import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, "name");

  if (!name) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid username",
    });
  }

  const user = await prisma.user.findFirst({
    where: {
      username: name,
    },
    select: {
      id: true,
      username: true,
      profilePicture: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw createError({
      statusCode: 404,
      statusMessage: "User not found",
    });
  }

  return user;
});
