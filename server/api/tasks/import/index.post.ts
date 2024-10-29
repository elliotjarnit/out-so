// Start importing videos from platform
import {tasks} from "@trigger.dev/sdk/v3";
import {getServerSession} from "#auth";

export default defineEventHandler(async (event) => {
  const { user } = await getServerSession(event);
  //
  // const user = {
  //   id: "sbdrf6h76mpqebyz"
  // }

  const body = await readBody(event);

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  if (!body?.id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'ID is required',
    });
  }

  const providerQuery = await useDrizzle().select().from(tables.providers).where(eq(tables.providers.id, body.id))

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

  const token = await getAccessToken(provider.id.toString())

  switch (provider.type) {
    case "youtube":
      return await tasks.trigger('youtube-import-channel', {
        youtubeChannelId: provider.platformId,
        user: user?.id ?? '',
        providerId: provider.id.toString(),
        accessToken: token,
      }, {
        tags: [`user:${user?.id}`, `provider:${provider.id}`],
        concurrencyKey: user?.id
      })
    case "tiktok":
      return await tasks.trigger('tiktok-import-channel', {
        user: user?.id ?? '',
        providerId: provider.id.toString(),
        accessToken: token,
      }, {
        tags: [`user:${user?.id}`, `provider:${provider.id}`],
        concurrencyKey: user?.id
      })
  }
})
