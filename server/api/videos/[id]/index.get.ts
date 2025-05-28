import { GetObjectCommand } from "@aws-sdk/client-s3";

export default eventHandler(async (event) => {
  let id = getRouterParam(event, "id");
  if (!id) {
    throw createError({
      statusMessage: "Invalid video ID",
      statusCode: 400,
    });
  }

  if (id.includes(".")) {
    const parts = id.split(".");
    if (parts.length > 1) {
      id = parts[0];
    }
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

  // Check if video is public and not expired
  if (video.publicallyAvailable && video.publicallyAvailableUntil) {
    if (new Date() > video.publicallyAvailableUntil) {
      // Video has expired, update its status
      await prisma.video.update({
        where: { id },
        data: {
          publicallyAvailable: false,
          publicallyAvailableUntil: null,
        },
      });
    }
  } else {
    // Check authentication for private videos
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
  }

  // If the video is not uploaded yet, return a 404
  if (!video.blobLocation) {
    throw createError({
      statusMessage: "Video not found",
      statusCode: 404,
    });
  }

  const runtimeConfig = useRuntimeConfig();

  try {
    const command = new GetObjectCommand({
      Bucket: runtimeConfig.private.cfBucket,
      Key: `${video.userId}/${video.id}.mp4`,
    });

    const response = await S3.send(command);
    const stream = response.Body;

    if (!stream) {
      throw createError({
        statusMessage: "Failed to fetch video",
        statusCode: 500,
      });
    }

    // Set appropriate headers
    setResponseHeaders(event, {
      'Content-Type': 'video/mp4',
      'Content-Length': response.ContentLength?.toString() || '',
      'Cache-Control': 'public, max-age=31536000',
    });

    return stream;
  } catch (error) {
    console.error('Error fetching video from S3:', error);
    throw createError({
      statusMessage: "Failed to fetch video",
      statusCode: 500,
    });
  }
});
