import { generateIdFromEntropySize } from "lucia";
import { argon2id } from '@noble/hashes/argon2';
import { bytesToHex, randomBytes } from '@noble/hashes/utils';
import {validateEmail, validateUsername, validatePassword} from "~/server/utils/auth";

export default eventHandler(async (event) => {
  const body = await readBody(event);
  const runtimeConfig = useRuntimeConfig();

  if (!validateUsername(body?.username)) {
    throw createError({
      message: "Invalid username",
      statusCode: 400
    });
  }

  if (!validateEmail(body?.email)) {
    throw createError({
      message: "Invalid email",
      statusCode: 400
    });
  }

  if (!validatePassword(body?.password)) {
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

  return user;
});
