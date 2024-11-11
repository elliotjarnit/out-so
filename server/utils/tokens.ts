import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient();

async function refreshToken(id: string) {
  const provider = await prisma.provider.findFirst({
    where: {
      id: Number(id),
    },
  });
  if (!provider) {
    return undefined;
  }

  let token: string;
  let expiresIn: number;
  switch (provider.type) {
    case "youtube": {
      const response = await fetch("https://www.googleapis.com/oauth2/v4/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          client_id: process.env.OAUTH_YOUTUBE_CLIENT_ID || "",
          client_secret: process.env.OAUTH_YOUTUBE_CLIENT_SECRET || "",
          refresh_token: provider.refreshToken,
          grant_type: "refresh_token",
        }),
      });
      const tokenData: any = await response.json();
      console.log(tokenData)
      token = tokenData.access_token;
      expiresIn = tokenData.expires_in;
      break;
    }
    case "tiktok": {
      const response = await fetch("https://open-api.tiktok.com/oauth/refresh_token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          client_key: process.env.OAUTH_TIKTOK_CLIENT_ID || "",
          client_secret: process.env.OAUTH_TIKTOK_CLIENT_SECRET || "",
          refresh_token: provider.refreshToken,
          grant_type: "refresh_token",
        }),
      });
      const tokenData: any = await response.json();

      token = tokenData.data.access_token;
      expiresIn = tokenData.data.expires_in;
      break;
    }
    default:
      return undefined;
  }

  await addAccessToken(id, token, expiresIn)
  return {
    access_token: token,
    refresh_token: provider.refreshToken,
    expires_in: expiresIn,
  }
}

export async function addAccessToken(id: string, token: string, expiresIn: number) {
  const now = Date.now() - 60000
  await useStorage<{token: string, expires: string}>('pat').setItem(id, {
    token,
    expires: new Date(now + expiresIn * 1000).toISOString(),
  })
  return token;
}

export async function getAccessToken(id: string) {
  // Get from KV and check if expired
  const now = Date.now()
  const tokenData = await useStorage<{token: string, expires: string}>('pat').getItem(id)
  let token = tokenData?.token

  if (!token || new Date(tokenData?.expires ?? 0) < new Date(now)) {
    const refreshData = await refreshToken(id)
    token = refreshData?.access_token
  }
  return token;
}

export async function getAccessAndRefreshToken(id: string) {
  const provider = await prisma.provider.findFirst({
    where: {
      id: Number(id),
    },
  });
  if (!provider) {
    return undefined;
  }

  const token = await getAccessToken(id)
  return {
    access_token: token,
    refresh_token: provider.refreshToken,
  }
}

export async function removeAccessToken(id: string) {
  return await useStorage<{token: string, expires: string}>('pat').removeItem(`${id}`)
}
