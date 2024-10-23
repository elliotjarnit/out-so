import {lower, providers} from "~/server/database/schema";
import {eq} from "drizzle-orm";

export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, 'name')

  if (!name) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid username'
    });
  }

  const users = await useDrizzle()
    .select()
    .from(tables.users)
    .where(eq(lower(tables.users.username), name.toLowerCase()))
    .limit(1)

  if (!users.length) {
    throw createError({
      statusCode: 404,
      statusMessage: 'User not found'
    });
  }

  const user = users[0];
  return useDrizzle().select().from(providers).where(eq(providers.userId, user.id)).all();
});
