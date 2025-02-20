export default eventHandler(async (event) => {
  const body = await readBody(event);

  if (body?.username) {
    if (!validateUsername(body?.username)) {
      throw createError({
        message: "Invalid username",
        statusCode: 400,
      });
    }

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
    if (!validateEmail(body?.email)) {
      throw createError({
        message: "Invalid email",
        statusCode: 400,
      });
    }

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
