export default eventHandler(async (event) => {
  const body = await readBody(event);

  if (body?.username) {
    const existingUser = await prisma.user.count({
      where: {
        username: body.username,
      },
    }).then(Boolean);

    return {
      exists: existingUser,
    };
  }

  if (body?.email) {
    const existingUser = await prisma.user.count({
      where: {
        email: body.email,
      },
    }).then(Boolean);

    return {
      exists: existingUser,
    };
  }
});
