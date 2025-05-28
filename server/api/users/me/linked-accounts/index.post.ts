// Route for linking an external account to the current user's account
export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const body = await readBody(event);
  const host = process.env.BASE_URL || "https://out.so";

  if (!body?.token) {
    throw createError({
      statusCode: 400,
      statusMessage: "Token is required",
    });
  }

  if (!body?.provider) {
    throw createError({
      statusCode: 400,
      statusMessage: "Provider is required",
    });
  }

  const linkedAccountCount = await prisma.provider.count({
    where: {
      userId: user.id,
    },
  });

  const plan = await getUserPlan(event);

  if (plan === 'free' && linkedAccountCount >= 5) {
    throw createError({
      statusCode: 400,
      statusMessage: "You have reached the maximum number of linked accounts",
    });
  }

  switch (body.provider) {
    case "YOUTUBE": {
      const reqBody = {
        client_id: process.env.OAUTH_YOUTUBE_CLIENT_ID || "",
        client_secret: process.env.OAUTH_YOUTUBE_CLIENT_SECRET || "",
        code: body.token,
        grant_type: "authorization_code",
        redirect_uri: `${host}/link/done`,
      };

      const response = await fetch(
        "https://www.googleapis.com/oauth2/v4/token",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams(reqBody),
        },
      );
      const tokenData: any = await response.json();

      // Get YouTube channel info
      const ytInfo = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?mine=true&part=id,snippet`,
        {
          headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
          },
        },
      );

      if (!ytInfo.ok) {
        console.error(await ytInfo.json());

        throw createError({
          statusCode: 400,
          statusMessage: "Invalid token",
        });
      }

      const ytInfoData: any = await ytInfo.json();

      const res = await $fetch<any>("/api/images", {
        method: "POST",
        body: {
          type: "pfp",
          url: ytInfoData.items[0].snippet.thumbnails.default.url,
        },
        headers: event.headers,
      });

      const data = {
        name: ytInfoData.items[0].snippet.title,
        picture: res.link,
        videoCount: 0,
      };

      // Link account to user
      const provider = await prisma.provider.upsert({
        where: {
          platformId: ytInfoData.items[0].id,
        },
        create: {
          user: {
            connect: {
              id: user.id,
            },
          },
          type: "YOUTUBE",
          refreshToken: await encryptToken(tokenData.refresh_token),
          platformId: ytInfoData.items[0].id,
          data: data,
        },
        update: {
          user: {
            connect: {
              id: user.id,
            },
          },
          refreshToken: await encryptToken(tokenData.refresh_token),
          data: data,
        },
      });

      // Add token to cache
      await addAccessToken(
        provider.id.toString(),
        tokenData.access_token,
        tokenData.expires_in,
      );
      data.videoCount = await getVideoCount(provider);

      provider.data = data;
      return provider;
    }
    case "TIKTOK": {
      const reqBody = {
        client_key: process.env.OAUTH_TIKTOK_CLIENT_ID || "",
        client_secret: process.env.OAUTH_TIKTOK_CLIENT_SECRET || "",
        code: decodeURI(body.token),
        grant_type: "authorization_code",
        redirect_uri: `${host}/link/done`,
      };

      const response = await fetch(
        "https://open.tiktokapis.com/v2/oauth/token/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams(reqBody),
        },
      );
      const tokenData: any = await response.json();

      // Get TikTok user info
      const ttInfo = await fetch(
        `https://open.tiktokapis.com/v2/user/info/?fields=display_name,avatar_url`,
        {
          headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
          },
        },
      );

      if (!ttInfo.ok) {
        console.error(await ttInfo.json());

        throw createError({
          statusCode: 400,
          statusMessage: "Invalid token",
        });
      }

      const ttInfoData: any = await ttInfo.json();

      const res = await $fetch<any>("/api/images", {
        method: "POST",
        body: {
          type: "pfp",
          url: ttInfoData.data.user.avatar_url,
        },
        headers: event.headers,
      });

      const data = {
        name: ttInfoData.data.user.display_name,
        picture: res.link,
        videoCount: 0,
      };

      const provider = await prisma.provider.upsert({
        where: {
          platformId: tokenData.open_id,
        },
        create: {
          user: {
            connect: {
              id: user.id,
            },
          },
          type: "TIKTOK",
          refreshToken: await encryptToken(tokenData.refresh_token),
          platformId: tokenData.open_id,
          data: data,
        },
        update: {
          user: {
            connect: {
              id: user.id,
            },
          },
          refreshToken: await encryptToken(tokenData.refresh_token),
          data: data,
        },
      });

      await addAccessToken(
        provider.id.toString(),
        tokenData.access_token,
        tokenData.expires_in,
      );
      data.videoCount = await getVideoCount(provider);

      provider.data = data;
      return provider;
    }
    case "INSTAGRAM": {
      const reqBody = {
        client_id: process.env.OAUTH_INSTAGRAM_CLIENT_ID || "",
        client_secret: process.env.OAUTH_INSTAGRAM_CLIENT_SECRET || "",
        code: body.token,
        grant_type: "authorization_code",
        redirect_uri: `${host}/link/done`,
      };

      const response = await fetch(
        "https://api.instagram.com/oauth/access_token",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams(reqBody),
        },
      );
      const tokenData: any = await response.json();

      if (!tokenData.access_token) {
        console.error(tokenData);
        throw createError({
          statusCode: 400,
          statusMessage: "Invalid token",
        });
      }

      // Get Instagram user info
      const igInfo = await fetch(
        `https://graph.instagram.com/me?fields=id,username,profile_picture_url`,
        {
          headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
          },
        },
      );

      if (!igInfo.ok) {
        console.error(await igInfo.json());
        throw createError({
          statusCode: 400,
          statusMessage: "Invalid token",
        });
      }

      const igInfoData: any = await igInfo.json();

      let data = {
        name: igInfoData.username,
        picture: "",
        videoCount: 0,
      };

      if (igInfoData.profile_picture_url) {
        const res = await $fetch<any>("/api/images", {
          method: "POST",
          body: {
            type: "pfp",
            url: igInfoData.profile_picture_url,
          },
          headers: event.headers,
        });

        data.picture = res.link;
      }

      const provider = await prisma.provider.upsert({
        where: {
          platformId: igInfoData.id,
        },
        create: {
          user: {
            connect: {
              id: user.id,
            },
          },
          type: "INSTAGRAM",
          refreshToken: await encryptToken(tokenData.access_token), // Instagram uses long-lived tokens
          platformId: igInfoData.id,
          data: data,
        },
        update: {
          user: {
            connect: {
              id: user.id,
            },
          },
          refreshToken: await encryptToken(tokenData.access_token),
          data: data,
        },
      });

      await addAccessToken(
        provider.id.toString(),
        tokenData.access_token,
        5184000, // Instagram long-lived tokens last 60 days
      );
      data.videoCount = await getVideoCount(provider);

      provider.data = data;
      return provider;
    }
    default: {
      throw createError({
        statusCode: 400,
        statusMessage: "Invalid provider",
      });
    }
  }
});
