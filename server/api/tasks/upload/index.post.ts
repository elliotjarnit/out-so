// Start importing videos from platform

import {serverSupabaseUser} from "#supabase/server";

export default defineEventHandler(async (event) => {
  // const user = await serverSupabaseUser(event);
  const body = await readBody(event);

  // Temp
  const user = {
    id: 'c0d575af-eb47-4c25-8c4a-3e0a7f17d21a'
  }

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

    if (provider.user !== user?.id) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Forbidden',
      });
    }

    const tokenData = await getAccessAndRefreshToken(provider.id.toString())
    const videoBlob = await hubBlob().serve(event, `${user?.id}/${body.videoId}.mp4`)

    switch (provider.type) {
      case "youtube":

    }
  }
})
