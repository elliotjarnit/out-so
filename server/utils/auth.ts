import type { H3Event } from "h3";
import { randomBytes } from "crypto";
import { auth } from '~/lib/auth';

export async function getUser(event: H3Event<Request>) {
  const session = await auth.api.getSession({
    headers: event.headers
  });

  if (!session) {
    throw createError({
      statusMessage: "Unauthorized",
      statusCode: 401,
    })
  }

  return session.user;
}

export function generateRandomString(length: number) {
  if (length % 2 !== 0) {
    length++;
  }

  return randomBytes(length / 2).toString("hex");
}
