import { auth } from '~/server/utils/auth';

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const body = await readBody(event);

  const changes: any = {};

  if (body.setupCompleted) {
    changes.setupCompleted = body.setupCompleted;
  }

  if (Object.keys(changes).length === 0) {
    return user;
  }

  const newUser = await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      ...changes,
    },
  });

  await auth.api.updateUser({
    headers: event.headers,
    body: {
      ...changes,
    }
  });

  return {
    ...newUser
  };
});
