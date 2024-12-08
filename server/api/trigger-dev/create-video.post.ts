import type { Prisma } from "@prisma/client";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (body?.trigger_secret != process.env.TRIGGER_SECRET) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
    });
  }

  const uploadedToId = body?.payload?.uploadedTo[0].platformId;
  const videoExistsQuery = await prisma.video.findMany({
    where: {
      uploadedTo: {
        path: ["$[*].platformId"],
        array_contains: [uploadedToId],
      },
    },
  });

  if (videoExistsQuery?.length > 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "Video already exists",
    });
  }

  const providerId = body?.payload?.uploadedTo[0].id;
  const provList = await prisma.provider.findMany({
    where: {
      id: providerId,
    },
  });

  if (provList.length == 0) {
    throw createError({
      statusCode: 404,
      statusMessage: "Provider not found",
    });
  }

  // Add picture
  body.payload.uploadedTo[0].picture = (
    provList[0]?.data as Prisma.JsonObject
  )?.picture;

  return prisma.video.create({
    data: {
      user: {
        connect: {
          id: body?.payload?.user,
        },
      },
      title: body?.payload?.title,
      description: body?.payload?.description,
      thumbnail: body?.payload?.thumbnail,
      uploadedTo: body?.payload?.uploadedTo,
      originalProvider: {
        connect: {
          id: body?.payload?.uploadedTo[0].id,
        },
      }
    },
  });
});
