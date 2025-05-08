import { GetObjectCommand } from "@aws-sdk/client-s3";

export default eventHandler(async (event) => {
  let id = getRouterParam(event, "id");

  if (!id) {
    throw createError({
      statusMessage: "Invalid image ID",
      statusCode: 400,
    });
  }

  if (id.includes(".")) {
    const parts = id.split(".");
    if (parts.length > 1) {
      id = parts[0];
    }
  }

  const image = await prisma.image.findUnique({
    where: {
      id,
    },
  });

  if (!image) {
    throw createError({
      statusMessage: "Image not found",
      statusCode: 404,
    });
  }

  // If it's not a PFP type, check authentication
  if (image.type !== "PFP") {
    try {
      const user = await getUser(event);
      if (!user) {
        throw createError({
          statusMessage: "Unauthorized",
          statusCode: 401,
        });
      }

      // Check if the image belongs to the authenticated user
      if (image.userId !== user.id) {
        throw createError({
          statusMessage: "Unauthorized",
          statusCode: 401,
        });
      }
    } catch (error) {
      throw createError({
        statusMessage: "Unauthorized",
        statusCode: 401,
      });
    }
  }

  // If the image is not uploaded yet, return a 404
  if (!image.uploaded || !image.link) {
    throw createError({
      statusMessage: "Image not found",
      statusCode: 404,
    });
  }

  try {
    const command = new GetObjectCommand({
      Bucket: "out-images",
      Key: `${image.id}.${image.link.split('.').pop()}`,
    });

    const response = await S3.send(command);
    const stream = response.Body;

    if (!stream) {
      throw createError({
        statusMessage: "Failed to fetch image",
        statusCode: 500,
      });
    }

    // Set appropriate headers
    setResponseHeaders(event, {
      'Content-Type': response.ContentType || 'image/jpeg',
      'Content-Length': response.ContentLength?.toString() || '',
      'Cache-Control': 'public, max-age=31536000',
    });

    return stream;
  } catch (error) {
    console.error('Error fetching image from S3:', error);
    throw createError({
      statusMessage: "Failed to fetch image",
      statusCode: 500,
    });
  }
});
