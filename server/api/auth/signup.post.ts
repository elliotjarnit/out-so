import {
  validateEmail,
  validatePassword,
  validateUsername,
} from "~/server/utils/auth";
import { Argon2id } from "oslo/password";
import { PrismaClient } from "@prisma/client";
import { DateTime } from "luxon";

const prisma = new PrismaClient();

export default eventHandler(async (event) => {
  const body = await readBody(event);
  const runtimeConfig = useRuntimeConfig();

  if (!validateUsername(body?.username)) {
    throw createError({
      message: "Invalid username",
      statusCode: 400,
    });
  }

  if (!validateEmail(body?.email)) {
    throw createError({
      message: "Invalid email",
      statusCode: 400,
    });
  }

  if (!validatePassword(body?.password)) {
    throw createError({
      message: "Invalid password",
      statusCode: 400,
    });
  }

  const argon = new Argon2id();
  const passwordHash = await argon.hash(
    body?.password + runtimeConfig.private.pepper,
  );

  const user = await prisma.user.create({
    data: {
      username: body?.username,
      email: body?.email,
      credentials: {
        create: [
          {
            type: "EMAIL_PASSWORD",
            hashedPassword: passwordHash,
          },
        ],
      },
    },
  });

  await replaceUserSession(event, {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      setupCompleted: user.setupCompleted,
      emailVerified: user.emailVerified,
      profilePicture: user.profilePicture || undefined,
    },
    loggedInAt: DateTime.now(),
  });

  await sendVerificationEmail(body?.email, user.id);

  return user;
});
