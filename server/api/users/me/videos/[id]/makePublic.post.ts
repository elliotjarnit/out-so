export default eventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  if (!id) {
    throw createError({
      statusMessage: "Invalid video ID",
      statusCode: 400,
    });
  }

  const video = await prisma.video.findUnique({
    where: {
      id,
    },
  });

  if (!video) {
    throw createError({
      statusMessage: "Video not found",
      statusCode: 404,
    });
  }

  // Check authentication
  try {
    const authHeader = event.headers.get('Authorization');
    if (authHeader?.startsWith('Trigger ')) {
      const secret = authHeader.split('Trigger ')[1];
      if (secret !== process.env.TRIGGER_SECRET) {
        throw createError({
          statusMessage: "Invalid secret",
          statusCode: 401,
        });
      }
      // Skip user authorization for trigger secret
    } else {
      const user = await getUser(event);
      if (!user) {
        throw createError({
          statusMessage: "Unauthorized",
          statusCode: 401,
        });
      }

      // Check if the video belongs to the authenticated user
      if (video.userId !== user.id) {
        throw createError({
          statusMessage: "Unauthorized",
          statusCode: 401,
        });
      }
    }
  } catch (error) {
    throw createError({
      statusMessage: "Unauthorized",
      statusCode: 401,
    });
  }

  // Set video to public with 10-minute expiration
  const expirationDate = new Date(new Date().getTime() + 10 * 60 * 1000);
  
  await prisma.video.update({
    where: {
      id,
    },
    data: {
      publicallyAvailable: true,
      publicallyAvailableUntil: expirationDate,
    },
  });

  return {
    success: true,
    expiresAt: expirationDate,
  };
});
