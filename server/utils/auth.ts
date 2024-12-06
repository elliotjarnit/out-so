import type { H3Event } from "h3";
import { base32 } from "oslo/encoding";
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export function sendVerificationEmail(email: string) {
  const token = generateRandomString(32);

  await prisma.
}

export function validatePassword(password: any) {
  return (
    typeof password === "string" &&
    password.length >= 6 &&
    password.length <= 255
  );
}

export function validateUsername(username: any) {
  return (
    typeof username === "string" &&
    username.length >= 3 &&
    username.length <= 31 &&
    /^[a-zA-Z0-9_]+$/.test(username) &&
    username[0] !== "_" &&
    username[username.length - 1] !== "_" &&
    username[0] !== " " &&
    username[username.length - 1] !== " "
  );
}

export function validateEmail(email: any) {
  return (
    typeof email === "string" &&
    email.split("@").length === 2 &&
    email.split("@")[0].length >= 1 &&
    email.split("@")[1].split(".").length === 2 &&
    email.split("@")[1].split(".")[0].length >= 1 &&
    email.split("@")[1].split(".")[1].length >= 1 &&
    email[0] !== " " &&
    email[email.length - 1] !== " " &&
    email.length <= 255
  );
}

export async function getUser(event: H3Event<Request>) {
  const session = await requireUserSession(event);
  return session.user;
}

const customEncoding = base32.NewEncoding("0123456789ABCDEFGHJKMNPQRSTVWXYZ");

export function generateRandomString(length: number) {
  return customEncoding.encode(crypto.randomBytes(length));
}
