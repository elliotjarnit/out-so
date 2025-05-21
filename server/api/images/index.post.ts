import { Upload } from "@aws-sdk/lib-storage";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import imageSize from '@coderosh/image-size';

const validImageExtensions = ["jpg", "jpeg", "png", "webp"];

export default eventHandler(async (event) => {
  let body: any;
  const contentType = event.headers.get('content-type') || '';

  if (contentType.includes('multipart/form-data')) {
    const formBody = await readMultipartFormData(event);

    if (!formBody) {
      throw createError({
        statusMessage: "Invalid body",
        statusCode: 400,
      });
    }

    body = {};
    for (const item of formBody || []) {
      if (['type', 'userId', 'url', 'connectedResourceId'].includes(item.name || '')) {
        body[item.name || ''] = item.data.toString();
      } else {
        body[item.name || ''] = item;
      }
    }
  } else if (contentType.includes('application/json')) {
    body = await readBody(event);
  } else {
    throw createError({
      statusMessage: "Unsupported content type",
      statusCode: 400,
    });
  }

  console.log(body)

  let userId: string;
  const authHeader = event.headers.get('Authorization')
  if (authHeader?.startsWith('Trigger ')) {
    const secret = authHeader.split('Trigger ')[1];
    if (secret !== process.env.TRIGGER_SECRET) {
      throw createError({
        statusMessage: "Invalid secret",
        statusCode: 401,
      });
    }

    userId = body.userId;
  } else {
    const user = await getUser(event);
    userId = user.id;
  }

  if (!userId) {
    throw createError({
      statusMessage: "Invalid user",
      statusCode: 400,
    });
  }

  const type = body.type;
  let file;
  let blob;
  let imageExtension;

  if (body.file) {
    file = body.file.data;
    if (!body.file.type?.startsWith("image/")) {
      throw createError({
        statusMessage: "File must be an image",
        statusCode: 400,
      });
    }
    const fileParts = body.file.filename?.split(".") || [];
    imageExtension = fileParts[fileParts.length - 1];
    blob = new Blob([body.file.data], { type: body.file.type });
  } else if (body.url) {
    const response = await fetch(body.url);
    if (!response.ok) {
      throw createError({
        statusMessage: "Invalid URL",
        statusCode: 400,
      });
    }
    file = await response.arrayBuffer();
    blob = new Blob([file], { type: response.headers.get("content-type") || "" });
    const fileParts = body.url.split(".")
    imageExtension = fileParts[fileParts.length - 1].split("?")[0];
  }

  if (!validImageExtensions.includes(imageExtension?.toLowerCase())) {
    imageExtension = "jpg";
  }

  if (
    !type ||
    !file ||
    !blob ||
    !imageExtension ||
    !["thumbnail", "pfp"].includes(type) ||
    (type === "thumbnail" && !body.connectedResourceId)
  ) {
    console.log(type)
    console.log(file)
    console.log(blob)
    console.log(imageExtension)
    console.log(body.connectedResourceId)
    throw createError({
      statusMessage: "Invalid body",
      statusCode: 400,
    });
  }

  let dbType: "THUMBNAIL" | "PFP" = "PFP";
  if (type === "thumbnail") dbType = "THUMBNAIL";
  else if (type === "pfp") dbType = "PFP";

  const size = blob.size / 1000000;
  const { width, height } = await imageSize(file);

  if (!width || !height) {
    throw createError({
      statusMessage: "Cannot get image dimensions",
      statusCode: 500,
    });
  }

  if (width > 2000 || height > 2000 || size > 30) {
    throw createError({
      statusMessage: "Image too large",
      statusCode: 400,
    });
  }

  if (type === "pfp") {
    // Find existing PFP image for this user
    const existingPfp = await prisma.image.findFirst({
      where: {
        type: "PFP",
        connectedResourceId: userId,
      },
    });

    if (existingPfp) {
      // Delete from S3 if it exists
      if (existingPfp.uploaded && existingPfp.link) {
        try {
          const deleteCommand = new DeleteObjectCommand({
            Bucket: "out-images",
            Key: `${existingPfp.id}.${existingPfp.link.split('.').pop()}`,
          });
          await S3.send(deleteCommand);
        } catch (error) {
          console.error('Error deleting old PFP from S3:', error);
        }
      }

      // Delete from database
      await prisma.image.delete({
        where: {
          id: existingPfp.id,
        },
      });
    }
  } else if (type === "thumbnail") {
    // Verify video exists
    const video = await prisma.video.findUnique({
      where: {
        id: body.connectedResourceId,
      },
    });

    if (!video) {
      throw createError({
        statusMessage: "Video not found",
        statusCode: 404,
      });
    }

    // Find existing thumbnail for this video
    const existingThumbnail = await prisma.image.findFirst({
      where: {
        type: "THUMBNAIL",
        connectedResourceId: body.connectedResourceId,
      },
    });

    if (existingThumbnail) {
      // Delete from S3 if it exists
      if (existingThumbnail.uploaded && existingThumbnail.link) {
        try {
          const deleteCommand = new DeleteObjectCommand({
            Bucket: "out-images",
            Key: `${existingThumbnail.id}.${existingThumbnail.link.split('.').pop()}`,
          });
          await S3.send(deleteCommand);
        } catch (error) {
          console.error('Error deleting old thumbnail from S3:', error);
        }
      }

      // Delete from database
      await prisma.image.delete({
        where: {
          id: existingThumbnail.id,
        },
      });
    }
  }

  const image = await prisma.image.create({
    data: {
      user: {
        connect: {
          id: userId,
        },
      },
      type: dbType,
      width,
      height,
      size,
      connectedResourceId: type === "thumbnail" ? body.connectedResourceId : userId,
    },
  });

  const fileName = `${image.id}.${imageExtension}`;

  const upload = new Upload({
    client: S3,
    params: {
      Bucket: "out-images",
      Key: fileName,
      Body: blob,
    },
  });
  await upload.done();

  const runtimeConfig = useRuntimeConfig();
  const link = runtimeConfig.public.baseURL + "/api/images/" + fileName;

  return await prisma.image.update({
    where: {
      id: image.id,
    },
    data: {
      uploaded: true,
      link
    },
  });
});
