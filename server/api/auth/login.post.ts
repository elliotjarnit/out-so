import { argon2id } from '@noble/hashes/argon2';
import { bytesToHex } from '@noble/hashes/utils';

export default eventHandler(async (event) => {
  const body = await readBody(event);
  const runtimeConfig = useRuntimeConfig();
  const lucia = await useLucia();

  if (body.username && body.email) {
    throw createError({
      message: "Only one of username or email is allowed",
      statusCode: 400
    });
  }

  if (
    typeof body?.password !== "string" ||
    body?.password.length < 6 ||
    body?.password.length > 255
  ) {
    throw createError({
      message: "Invalid password",
      statusCode: 400
    });
  }

  let existingUser: any;

  if (body.username) {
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

    existingUser = await useDrizzle()
      .select()
      .from(tables.users)
      .where(eq(tables.users.username, body.username))
      .get();

    if (!existingUser) {
      throw createError({
        message: "Incorrect username",
        statusCode: 400
      });
    }
  } else if (body.email) {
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

    existingUser = await useDrizzle()
      .select()
      .from(tables.users)
      .where(eq(tables.users.email, body.email))
      .get();

    if (!existingUser) {
      throw createError({
        message: "Incorrect email",
        statusCode: 400
      });
    }
  }

  const salt = existingUser?.passwordHash?.slice(-32);
  const givenHash = argon2id(body?.password + runtimeConfig.private.pepper, salt, {
    m: 47104,
    t: 1,
    dkLen: 32,
    p: 1
  });

  const validPassword = bytesToHex(givenHash) + salt === existingUser.passwordHash;
  if (!validPassword) {
    throw createError({
      message: "Incorrect password",
      statusCode: 400
    });
  }

  const session = await lucia.createSession(existingUser.id, {});
  appendHeader(event, "Set-Cookie", lucia.createSessionCookie(session.id).serialize());

  return {
    id: existingUser.id,
    username: existingUser.username,
    email: existingUser.email
  }
});
