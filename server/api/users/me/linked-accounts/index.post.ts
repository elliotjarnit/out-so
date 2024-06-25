// Route for linking an external account to the current user's account

import {serverSupabaseUser} from "#supabase/server";
import {providers} from "~/server/database/schema";

export default defineEventHandler(async (event) => {
  // const user = await serverSupabaseUser(event);
  const body = await readBody(event);
  const host = event.headers.get('host')

  // if (!user) {
  //   throw createError({
  //     statusCode: 401,
  //     statusMessage: 'Unauthorized',
  //   });
  // }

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
    case "youtube":
      // Get refresh token from YouTube
      const response = await fetch("https://www.googleapis.com/oauth2/v4/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          client_id: "224277048314-i797n4jb657dqahih6ldnmp37llsnqug.apps.googleusercontent.com",
          client_secret: process.env.YOUTUBE_SECRET ?? '',
          code: body.token,
          grant_type: "authorization_code",
          redirect_uri: `https://${host}/link/done`,
        }),
      });
      const tokenData: any = await response.json();

      // Get YouTube channel info
      const ytInfo = await fetch(`https://www.googleapis.com/youtube/v3/channels?mine=true&part=snippet`, {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });
      const data: any = await ytInfo.json();

      // Link account to user
      const dbResult = await useDrizzle().insert(providers).values({
        "user": '1',
        "type": "youtube",
        "refreshToken": tokenData.refresh_token,
        "data": JSON.stringify(data.items[0].snippet),
        "created": Date.now(),
        "updated": Date.now(),
      }).returning();
      return {
        tokenData,
        data,
        dbResult,
      };

      // Add token to cache
      addAccessToken('1', tokenData.access_token, tokenData.expires_in);

      return {
        name: data.items[0].snippet.title,
        picture: data.items[0].snippet.thumbnails.default.url,
      };
    default:
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid provider',
      });
  }
});
