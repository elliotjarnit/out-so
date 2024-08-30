import { generateIdFromEntropySize } from "lucia";
import { argon2id } from '@noble/hashes/argon2';
import { bytesToHex, randomBytes } from '@noble/hashes/utils';

export default eventHandler(async (event) => {
  const body = await readBody(event);
  const runtimeConfig = useRuntimeConfig();
  const lucia = await useLucia();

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

  if (
    typeof body?.email !== "string" ||
    body?.email?.split("@").length !== 2 ||
    body?.email?.split("@")[0].length < 1 ||
    body?.email?.split("@")[1]?.split(".").length !== 2 ||
    body?.email?.split("@")[1]?.split(".")[0].length < 1 ||
    body?.email?.split("@")[1]?.split(".")[1].length < 1  ||
    body?.email[0] === " " ||
    body?.email[body?.email.length - 1] === " " ||
    body?.email.length > 255
  ) {
    throw createError({
      message: "Invalid email",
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

  const salt = generateIdFromEntropySize(20);
  const passwordHash = argon2id(body?.password + runtimeConfig.private.pepper, salt, {
    m: 47104,
    t: 1,
    dkLen: 32,
    p: 1
  });
  const userId = generateIdFromEntropySize(10);

  const user = await useDrizzle().insert(tables.users).values({
    id: userId,
    username: body?.username,
    email: body?.email,
    passwordHash: bytesToHex(passwordHash) + salt,
  }).returning({
    id: tables.users.id,
    username: tables.users.username,
    email: tables.users.email
  }).get();

  const session = await lucia.createSession(userId, {});
  appendHeader(event, "Set-Cookie", lucia.createSessionCookie(session.id).serialize());

  return user;
});
