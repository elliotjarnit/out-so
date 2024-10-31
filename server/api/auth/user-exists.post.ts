import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient();

export default eventHandler(async (event) => {
  const body = await readBody(event);

  if (body?.username) {
    if (
      typeof body?.username !== "string" ||
      body?.username?.length < 3 ||
      body?.username?.length > 31 ||
      !/^[a-zA-Z0-9_]+$/.test(body?.username) ||
      body?.username[0] === "_" ||
      body?.username[body?.username.length - 1] === "_" ||
      body?.username[0] === " " ||
      body?.username[body?.username.length - 1] === " "
    ) {
      throw createError({
        message: "Invalid username",
        statusCode: 400
      });
    }

    const existingUser = await useDrizzle()
      .select()
      .from(tables.users)
      .where(eq(tables.users.username, body.username))
      .get();

    return {
      exists: !!existingUser
    }
  }

  if (body?.email) {
    if (
      typeof body?.email !== "string" ||
      body?.email.split("@").length !== 2 ||
      body?.email.split("@")[0].length < 1 ||
      body?.email.split("@")[1].split(".").length !== 2 ||
      body?.email.split("@")[1].split(".")[0].length < 1 ||
      body?.email.split("@")[1].split(".")[1].length < 1  ||
      body?.email[0] === " " ||
      body?.email[body?.email.length - 1] === " " ||
      body?.email.length > 255
    ) {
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
