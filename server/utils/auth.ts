import type { H3Event } from "h3";
import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'crypto';

const prisma = new PrismaClient();
const resend = useResend();
const runtimeConfig = useRuntimeConfig();

export async function sendVerificationEmail(email: string, userId: number) {
  const token = generateRandomString(32);

  const date = new Date();
  date.setHours(date.getHours() + 1);

  const tokenData = await prisma.verificationToken.create({
    data: {
      token,
      type: "EMAIL",
      identifier: email,
      userId,
      expires: date,
    },
  })

  const emailData = await resend.emails.send({
    from: 'Out.so <noreply@out.so>',
    to: [email],
    subject: 'Verify your email',
    text: `Click this link to verify your email: ${runtimeConfig.public.baseURL}/verify/${tokenData.token}`,
  })

  if (emailData.error) {
    console.error(emailData.error);
    throw new Error("Failed to send email");
  }

  return emailData.data?.id;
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

export function generateRandomString(length: number) {
  if (length % 2 !== 0) {
    length++;
  }

  return randomBytes(length / 2).toString("hex");
}
