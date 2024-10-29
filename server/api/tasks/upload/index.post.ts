import {youtubeUploadTask} from "~/trigger/youtube/upload";
import {getServerSession} from "#auth";

export default defineEventHandler(async (event) => {
  const { user } = await getServerSession(event);
  const body = await readBody(event);

  // Temp
  // const user = {
  //   id: 'oimz2gvfz6rfqbzz'
  // }

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  if (!body?.videoId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'ID of video to upload is required',
    });
  }

  if (!body?.providerIds) {
    throw createError({
      statusCode: 400,
      statusMessage: 'IDs of providers to upload to are required',
    });
  }

  for (const providerId of body.providerIds) {
    const providerQuery = await useDrizzle().select().from(tables.providers).where(eq(tables.providers.id, providerId))

    if (providerQuery.length === 0) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Provider not found',
      });
    }

    const provider = providerQuery[0]

    if (provider.userId !== user?.id) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Forbidden',
      });
    }

    const tokenData = await getAccessAndRefreshToken(provider.id.toString())

    switch (provider.type) {
      case "youtube":
        await youtubeUploadTask.trigger({
          providerId: provider.id.toString(),
          providerAuth: {
            access_token: tokenData?.access_token ?? '',
            refresh_token: tokenData?.refresh_token ?? '',
          },
          videoId: body.videoId,
          user: user.id
        }, {
          tags: [`user:${user?.id}`, `provider:${provider.id}`],
          concurrencyKey: user?.id
        })
        break
    }
  }
})
