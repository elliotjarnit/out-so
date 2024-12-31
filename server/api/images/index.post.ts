import { Upload } from "@aws-sdk/lib-storage";
import * as imageSize from "image-size";

export default eventHandler(async (event) => {
  const user = await getUser(event);
  const body = await readMultipartFormData(event);
  console.log(body);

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
  const { width, height } = imageSize.default(file);

  if (!width || !height) {
    throw createError({
      statusMessage: "Cannot get image dimensions",
      statusCode: 500,
    });
  }

  if (width > 2000 || height > 2000 || size > 10) {
    throw createError({
      statusMessage: "Image too large",
      statusCode: 400,
    });
  }

  const image = await prisma.image.create({
    data: {
      user: {
        connect: {
          id: user.id,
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
      Body: file,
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
