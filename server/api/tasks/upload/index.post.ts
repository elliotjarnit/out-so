import { youtubeUploadTask } from "~/trigger/youtube/upload";
import { getUser } from "~/server/utils/auth";
import { PrismaClient } from "@prisma/client";
import { DateTime } from "luxon";

const prisma = new PrismaClient();

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const body = await readBody(event);

  // Temp
  // const user = {
  //   id: 'oimz2gvfz6rfqbzz'
  // }

  if (!body?.videoId) {
    throw createError({
      statusCode: 400,
      statusMessage: "ID of video to upload is required",
    });
  }

  if (!body?.providerIds) {
    throw createError({
      statusCode: 400,
      statusMessage: "IDs of providers to upload to are required",
    });
  }

  if (!body?.date) {
    throw createError({
      statusCode: 400,
      statusMessage: "Date is required",
    });
  }

  const date = DateTime.fromISO(body.date, { setZone: true });

  console.log(date.hour);
  console.log(date.diffNow());

  if (date.diffNow().milliseconds < 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "Date must be in future",
    });
  }

  for (const providerId of body.providerIds) {
    const provider = await prisma.provider.findUnique({
      where: {
        id: providerId,
      },
    });

    if (!provider) {
      throw createError({
        statusCode: 404,
        statusMessage: "Provider not found",
      });
    }

    if (provider.userId !== user?.id) {
      throw createError({
        statusCode: 403,
        statusMessage: "Forbidden",
      });
    }

    const tokenData = await getAccessAndRefreshToken(provider.id.toString());

    switch (provider.type) {
      case "youtube":
        await youtubeUploadTask.trigger(
          {
            providerId: provider.id.toString(),
            providerAuth: {
              access_token: tokenData?.access_token ?? "",
              refresh_token: tokenData?.refresh_token ?? "",
            },
            videoId: body.videoId,
            user: user.id,
          },
          {
            tags: [`user:${user?.id}`, `provider:${provider.id}`],
            concurrencyKey: user?.id.toString(),
            delay: date.toJSDate(),
          },
        );
        break;
    }
  }

  setResponseStatus(event, 204);
  return;
});
