import {H3Event} from "h3";
import {getServerSession} from "#auth";
import { PrismaClient } from '@prisma/client'
import {Argon2id} from "oslo/password";

const prisma = new PrismaClient();

export default async function login(identifier: string, identifierType: 'email' | 'username', password?: string) {
  const runtimeConfig = useRuntimeConfig();

  if (!validatePassword(password)) {
    return null;
  }

  let existingUser: any;

  if (identifierType === 'username') {
    if (!validateUsername(identifier)) return null;

    existingUser = await prisma.user.findFirst({
      where: {
        username: identifier
      }
    });

    if (!existingUser) return null;
  } else if (identifierType === 'email') {
    if (!validateEmail(identifier)) return null;

    existingUser = await prisma.user.findFirst({
      where: {
        email: identifier
      }
    });

    if (!existingUser) return null;
  }

  const argon = new Argon2id();

  const validPassword = argon.verify(existingUser.passwordHash, password + runtimeConfig.private.pepper);
  if (!validPassword) {
    return null;
  }

  return {
    id: existingUser.id,
    username: existingUser.username,
    email: existingUser.email,
    setupCompleted: existingUser.setupCompleted,
  }
}

export function validatePassword(password: any) {
  return typeof password === "string" &&
    password.length >= 6 &&
    password.length <= 255;
}

export function validateUsername(username: any) {
  return typeof username === "string" &&
    username.length >= 3 &&
    username.length <= 31 &&
    /^[a-zA-Z0-9_]+$/.test(username) &&
    username[0] !== "_" &&
    username[username.length - 1] !== "_" &&
    username[0] !== " " &&
    username[username.length - 1] !== " ";
}

export function validateEmail(email: any) {
  return typeof email === "string" &&
    email.split("@").length === 2 &&
    email.split("@")[0].length >= 1 &&
    email.split("@")[1].split(".").length === 2 &&
    email.split("@")[1].split(".")[0].length >= 1 &&
    email.split("@")[1].split(".")[1].length >= 1 &&
    email[0] !== " " &&
    email[email.length - 1] !== " " &&
    email.length <= 255;
}

export async function getUser(event: H3Event<Request>) {
  const session = await getServerSession(event);
  if (!session || !session.user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }
  return session.user;
}
