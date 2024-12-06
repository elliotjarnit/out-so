import { PrismaClient } from "@prisma/client";
import { Argon2id } from "oslo/password";
import { DateTime } from "luxon";

const prisma = new PrismaClient();

export default eventHandler(async (event) => {
  const runtimeConfig = useRuntimeConfig();
  const body = await readBody(event);

  const password = body?.password;
  const username = body?.username;
  const email = body?.email;

  if (!validatePassword(password)) {
    throw createError({
      message: "Invalid password",
      statusCode: 400,
    });
  }

  let existingUser: any;

  if (username) {
    if (!validateUsername(username)) {
      throw createError({
        message: "Invalid username",
        statusCode: 400,
      });
    }

    existingUser = await prisma.user.findFirst({
      where: {
        username,
      },
    });

    if (!existingUser) {
      throw createError({
        message: "User not found",
        statusCode: 404,
      });
    }
  } else if (email) {
    if (!validateEmail(email)) {
      throw createError({
        message: "Invalid email",
        statusCode: 400,
      });
    }

    existingUser = await prisma.user.findFirst({
      where: {
        email,
      },
    });

    if (!existingUser) {
      throw createError({
        message: "User not found",
        statusCode: 404,
      });
    }
  }

  const argon = new Argon2id();

  const validPassword = argon.verify(
    existingUser.passwordHash,
    password + runtimeConfig.private.pepper,
  );
  if (!validPassword) {
    throw createError({
      message: "Invalid password",
      statusCode: 400,
    });
  }

  const user = {
    id: existingUser.id,
    username: existingUser.username,
    email: existingUser.email,
    setupCompleted: existingUser.setupCompleted,
    emailVerified: existingUser.emailVerified,
  };

  await replaceUserSession(event, {
    user,
    loggedInAt: DateTime.now(),
  });

  return user;
});
