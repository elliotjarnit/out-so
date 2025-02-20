import { Argon2id } from "oslo/password";
import { DateTime } from "luxon";

export default eventHandler(async (event) => {
  const runtimeConfig = useRuntimeConfig();
  const body = await readBody(event);

  const password = body?.password;
  const username = body?.username;
  const email = body?.email;

  if (!validatePassword(password)) {
    throw createError({
      statusMessage: "Invalid password",
      statusCode: 400,
    });
  }

  let existingUser: any;

  if (username) {
    if (!validateUsername(username)) {
      throw createError({
        statusMessage: "Invalid username",
        statusCode: 400,
      });
    }

    try {
      existingUser = await prisma.user.findFirst({
        where: {
          username,
        },
        include: {
          credentials: {
            where: {
              type: "EMAIL_PASSWORD",
            },
          },
        },
      });
    } catch (error) {
      throw createError({
        statusMessage: "Failed to fetch user",
        statusCode: 500,
      });
    }
  } else if (email) {
    if (!validateEmail(email)) {
      throw createError({
        statusMessage: "Invalid email",
        statusCode: 400,
      });
    }

    try {
      existingUser = await prisma.user.findFirst({
        where: {
          email,
        },
        include: {
          credentials: {
            where: {
              type: "EMAIL_PASSWORD",
            },
          },
        },
      });
    } catch (error) {
      throw createError({
        statusMessage: "Failed to fetch user",
        statusCode: 500,
      });
    }
  }

  if (!existingUser) {
    throw createError({
      statusMessage: username ? "Invalid username" : "Invalid email",
      statusCode: 404,
    });
  }

  if (!existingUser.credentials || existingUser.credentials.length !== 1) {
    throw createError({
      statusMessage: "Invalid password",
      statusCode: 400,
    });
  }

  const argon = new Argon2id();

  const validPassword = argon.verify(
    existingUser.credentials[0].hashedPassword,
    password + runtimeConfig.private.pepper,
  );
  if (!validPassword) {
    throw createError({
      statusMessage: "Invalid password",
      statusCode: 400,
    });
  }

  const user = {
    id: existingUser.id,
    username: existingUser.username,
    email: existingUser.email,
    setupCompleted: existingUser.setupCompleted,
    emailVerified: existingUser.emailVerified,
    profilePicture: existingUser.profilePicture || undefined,
  };

  await replaceUserSession(event, {
    user,
    loggedInAt: DateTime.now(),
  });

  return user;
});
