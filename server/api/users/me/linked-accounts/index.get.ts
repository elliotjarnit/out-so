import {providers} from "~/server/database/schema";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const user = event.context.user;

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  return useDrizzle().select().from(providers).where(eq(providers.userId, user.id)).get();
});
