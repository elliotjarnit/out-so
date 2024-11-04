import {H3Event} from "h3";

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
  const session = await getUserSession(event)
  if (!session || !session.user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }
  return session.user;
}
