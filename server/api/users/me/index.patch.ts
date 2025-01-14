export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const body = await readBody(event);

  const changes: any = {};

  if (body.setupCompleted) {
    changes.setupCompleted = body.setupCompleted;
  }

  if (body.username) {
    changes.username = body.username;
  }

  if (body.email) {
    changes.email = body.email;
    changes.emailVerified = false;
  }

  const newUser = await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      ...changes,
    },
  });

  if (!newUser.emailVerified) {
    await sendVerificationEmail(newUser.email, newUser.id);
  }

  const safeUser = {
    id: newUser.id,
    email: newUser.email,
    username: newUser.username,
    setupCompleted: newUser.setupCompleted,
    emailVerified: newUser.emailVerified,
  };

  await replaceUserSession(event, {
    user: safeUser,
  });

  return safeUser;
});
