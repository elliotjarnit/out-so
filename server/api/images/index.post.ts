import { Upload } from "@aws-sdk/lib-storage";
import imageSize from '@coderosh/image-size';

export default eventHandler(async (event) => {
  let body = await readMultipartFormData(event);
  if (!body) {
    const jsonBody = await readBody(event);

    if (!jsonBody) {
      throw createError({
        statusMessage: "Invalid body",
        statusCode: 400,
      });
    }

    body = [];
    for (const key in jsonBody) {
      if (typeof jsonBody[key] === "string") {
        body.push({
          name: key,
          data: Buffer.from(jsonBody[key]),
        });
      }
    }
  }

  let userId;
  const authHeader = event.headers.get('Authorization')
  if (authHeader?.startsWith('Trigger ')) {
    const secret = authHeader.split('Trigger ')[1];
    if (secret !== process.env.TRIGGER_SECRET) {
      throw createError({
        statusMessage: "Invalid secret",
        statusCode: 401,
      });
    }
    console.log(body)
    const id = body.find((item) => item.name === 'userId')
    console.log(id)
    if (!id) {
      throw createError({
        statusMessage: "Invalid user",
        statusCode: 400,
      });
    }

    userId = parseInt(id.data.toString());
    console.log(userId)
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

  let type;
  let file;
  let blob;
  let imageExtension;

  for (const item of body || []) {
    if (item.name === "type") {
      type = item.data.toString();
    } else if (item.name === "file") {
      file = item.data;
      if (!item.type?.startsWith("image/")) {
        throw createError({
          statusMessage: "File must be an image",
          statusCode: 400,
        });
      }
      const fileParts = item.filename?.split(".") || [];
      imageExtension = fileParts[fileParts.length - 1];
      blob = new Blob([item.data], { type: item.type });
    } else if (item.name === "url") {
      const url = item.data.toString();
      const response = await fetch(url);
      if (!response.ok) {
        throw createError({
          statusMessage: "Invalid URL",
          statusCode: 400,
        });
      }
      file = await response.arrayBuffer();
      blob = new Blob([file], { type: response.headers.get("content-type") || "" });
      const fileParts = url.split(".")
      imageExtension = fileParts[fileParts.length - 1].split("?")[0];
    }
  }

  if (
    !type ||
    !file ||
    !blob ||
    !imageExtension ||
    !["thumbnail", "pfp"].includes(type)
  ) {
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

  return await prisma.image.update({
    where: {
      id: image.id,
    },
    data: {
      uploaded: true,
      link: "https://images.out.so/" + fileName,
    },
  });
});
