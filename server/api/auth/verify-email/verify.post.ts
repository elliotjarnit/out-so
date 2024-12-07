import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default eventHandler(async (event) => {
  const user = await getUser(event);
  const body = await readBody(event);

  if (user.emailVerified) {
    return;
  }

  if (!body.token) {
    throw createError({
      message: "Missing token",
      statusCode: 400,
    });
  }

  const [tokenData] = await prisma.$transaction([
    prisma.verificationToken.findUnique({
      where: {
        token: body.token,
        identifier: user.email,
        userId: user.id,
      },
    }),
    prisma.verificationToken.deleteMany({
      where: {
        token: body.token,
        identifier: user.email,
        userId: user.id,
      },
    }),
  ])

  if (!tokenData) {
    throw createError({
      message: "Invalid token",
      statusCode: 400,
    });
  }

  const now = new Date();
  if (tokenData.expires < now) {
    throw createError({
      message: "Token expired",
      statusCode: 400,
    });
  }

  await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      emailVerified: true,
    },
  });

  const newUser = structuredClone(user);
  newUser.emailVerified = true;

  console.log('newUser', newUser);

  return await replaceUserSession(event, {
    user: newUser
  })
});