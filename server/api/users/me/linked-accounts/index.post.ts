// Route for linking an external account to the current user's account
import {providers, users} from "~/server/database/schema";

export default defineEventHandler(async (event) => {
  const user = event.context.user;
  const body = await readBody(event);
  const host = event.headers.get('host')

  if (!body.dev) {
    return;
  }

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    });
  }

  if (!body?.token) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Token is required',
    });
  }

  if (!body?.provider) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Provider is required',
    });
  }

  switch (body.provider) {
    case "youtube": {
      // Get refresh token from YouTube
      const response = await fetch("https://www.googleapis.com/oauth2/v4/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          client_id: process.env.OAUTH_YOUTUBE_CLIENT_ID,
          client_secret: process.env.OAUTH_YOUTUBE_CLIENT_SECRET,
          code: body.token,
          grant_type: "authorization_code",
          redirect_uri: `https://${host}/link/done`,
        }),
      });
      const tokenData: any = await response.json();

      // Get YouTube channel info
      const ytInfo = await fetch(`https://www.googleapis.com/youtube/v3/channels?mine=true&part=id,snippet`, {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });

      if (!ytInfo.ok) {
        console.error(await ytInfo.json());

        throw createError({
          statusCode: 400,
          statusMessage: 'Invalid token',
        });
      }

      const ytInfoData: any = await ytInfo.json();

      const data = {
        name: ytInfoData.items[0].snippet.title,
        picture: ytInfoData.items[0].snippet.thumbnails.default.url
      }

      // Link account to user
      const provider = await useDrizzle().insert(providers).values({
        "userId": user.id,
        "type": "youtube",
        "refreshToken": tokenData.refresh_token,
        "platformId": ytInfoData.items[0].id,
        "data": data,
      }).returning().get();

      // Add token to cache
      await addAccessToken(provider.id.toString(), tokenData.access_token, tokenData.expires_in);
      data.videoCount = await getVideoCount(provider);

      provider.data = data;
      return provider;
    }
    case "tiktok": {
      const response = await fetch("https://open-api.tiktok.com/oauth/access_token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          "client_key": process.env.OAUTH_TIKTOK_CLIENT_ID,
          "client_secret": process.env.OAUTH_TIKTOK_CLIENT_SECRET,
          "code": body.token,
          "grant_type": "authorization_code",
          "redirect_uri": `https://${host}/link/done`,
        }),
      });
      const tokenData: any = await response.json();

      const data = {
        name: tokenData.open_id,
        picture: tokenData.avatar_url
      }

      const provider = await useDrizzle().insert(providers).values({
        "userId": user.id,
        "type": "tiktok",
        "refreshToken": tokenData.refresh_token,
        "platformId": tokenData.open_id,
        "data": data,
      }).returning().get();

      await addAccessToken(provider.id.toString(), tokenData.access_token, tokenData.expires_in);

      provider.data = data;
      return provider;
    }
    default: {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid provider',
      });
    }
  }
});
