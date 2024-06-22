// Route for linking an external account to the current user's account

import {serverSupabaseUser} from "#supabase/server";
import {providers} from "~/server/database/schema";

export default defineEventHandler(async (event) => {
  console.log(0);
  // const db = useDrizzle();

  // const user = await serverSupabaseUser(event);
  const body = await readBody(event);

  console.log(1);

  // if (!user) {
  //   throw createError({
  //     statusCode: 401,
  //     statusMessage: 'Unauthorized',
  //   });
  // }

  const token = body.token;
  if (!token) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Token is required',
    });
  }

  console.log(2);
  return 'h';

  // let data: any;
  // switch (body.provider) {
  //   case "youtube":
  //     console.log(3);
  //     // Get refresh token from YouTube
  //     const url = "https://www.googleapis.com/oauth2/v4/token"
  //
  //     const response = await fetch(url, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/x-www-form-urlencoded",
  //       },
  //       body: new URLSearchParams({
  //         client_id: "224277048314-i797n4jb657dqahih6ldnmp37llsnqug.apps.googleusercontent.com",
  //         client_secret: process.env.YOUTUBE_SECRET ?? '',
  //         code: token,
  //         grant_type: "authorization_code",
  //         redirect_uri: 'https://out.so/link/done',
  //       }),
  //     });
  //     console.log(4);
  //
  //     const tokenData: any = await response.json();
  //     console.log(tokenData);
  //
  //     console.log(5);
  //
  //     const ytInfo = await fetch(`https://www.googleapis.com/youtube/v3/channels?mine=true&part=snippet`, {
  //       headers: {
  //         Authorization: `Bearer ${tokenData.access_token}`,
  //       },
  //     });
  //     data = await ytInfo.json();
  //
  //     console.log(data);
  //
  //     db.insert(providers).values({
  //       "user": '1',
  //       "type": "youtube",
  //       "refreshToken": tokenData.refresh_token,
  //       "data": JSON.stringify(data.items[0].snippet),
  //       "created": Date.now(),
  //       "updated": Date.now(),
  //     })
  //
  //     console.log(7);
  //
  //     addAccessToken('1', tokenData.access_token, tokenData.expires_in);
  //
  //     console.log(8);
  //
  //     return {
  //       name: data.items[0].snippet.title,
  //       picture: data.items[0].snippet.thumbnails.default.url,
  //     };
  //   default:
  //     throw createError({
  //       statusCode: 400,
  //       statusMessage: 'Invalid provider',
  //     });
  // }
});
