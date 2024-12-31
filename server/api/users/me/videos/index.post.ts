import { Upload } from "@aws-sdk/lib-storage";

const runtimeConfig = useRuntimeConfig();

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const form = await readMultipartFormData(event);

  const data: any = {};
  let file: any;

  for (const item of form || []) {
    if (item.name === "title") {
      data.title = item.data.toString();
    } else if (item.name === "description") {
      data.description = item.data.toString();
    } else if (item.name === "thumbnail") {
      if (item.type?.startsWith("text")) {
        data.thumbnail = item.data.toString();
      } else {
        const formData = new FormData();
        formData.append("type", "thumbnail");
        const blob = new Blob([item.data], { type: item.type });
        formData.append("file", blob, "thumbnail.jpg");
        const thumbnailInfo = await $fetch("/api/images", {
          method: "POST",
          body: formData,
          headers: {
            Cookie: event.headers.get("Cookie") || "",
            "Content-Type": "multipart/form-data",
          },
        });
        data.thumbnail = thumbnailInfo.link;
      }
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
