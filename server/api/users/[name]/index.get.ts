import { eq } from 'drizzle-orm';
import {lower} from "~/server/database/schema";

export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, 'name')

  if (!name) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid username'
    });
  }

  const users = await useDrizzle()
    .select(['id', 'type', 'platformId', 'data'])
    .from(tables.users)
    .where(eq(lower(tables.users.username), name.toLowerCase()))
    .limit(1)

  if (!users.length) {
    throw createError({
      statusCode: 404,
      statusMessage: 'User not found'
    });
  }

  return users[0]
});
