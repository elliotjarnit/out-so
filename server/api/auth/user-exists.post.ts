import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient();

export default eventHandler(async (event) => {
  const body = await readBody(event);

  if (body?.username) {
    if (!validateUsername(body?.username)) {
      throw createError({
        message: "Invalid username",
        statusCode: 400
      });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        username: body.username
      }
    });

    return {
      exists: !!existingUser
    }
  }

  if (body?.email) {
    if (!validateEmail(body?.email)) {
      throw createError({
        message: "Invalid email",
        statusCode: 400
      });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        email: body.email
      }
    });

    return {
      exists: !!existingUser
    }
  }
})
