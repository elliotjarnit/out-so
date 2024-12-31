import { PrismaClient } from "@prisma/client";
import { S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";

const prisma = new PrismaClient();
const runtimeConfig = useRuntimeConfig();

const S3 = new S3Client({
  region: "auto",
  endpoint: `https://0e3f711f1998a9ce7b9e3467d088988f.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: runtimeConfig.private.awsKey,
    secretAccessKey: runtimeConfig.private.awsSecret,
  },
});

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const form = await readMultipartFormData(event);

  const data: any = {};
  let file: any;

  for (const item of form) {
    if (item.name === "title") {
      data.title = item.data.toString();
    } else if (item.name === "description") {
      data.description = item.data.toString();
    } else if (item.name === "thumbnail") {
      data.thumbnail = item.data.toString();
    } else if (item.name === "tags") {
      data.tags = JSON.parse(item.data.toString());
    } else if (item.name === "file") {
      file = item.data;
    }
  }

  if (!data.title || !file) {
    throw createError({
      statusMessage: "Invalid body",
      statusCode: 400,
    });
  }

  const video = await prisma.video.create({
    data: {
      user: {
        connect: {
          id: user.id,
        },
      },
      title: data.title,
      description: data.description || "",
      thumbnail: data.thumbnail || "",
      tags: data.tags,
      uploadedTo: {},
    },
  });

  const blobLocation = `${user.id}/${video.id}.mp4`;

  const upload = new Upload({
    client: S3,
    params: {
      Bucket: runtimeConfig.private.cfBucket || "out-videos",
      Key: blobLocation,
      Body: file,
    },
  });
  await upload.done();

  return await prisma.video.update({
    where: {
      id: video.id,
    },
    data: {
      blobLocation,
    },
  });
});
