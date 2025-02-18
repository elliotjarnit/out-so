import type { Prisma } from "@prisma/client";
import { PrismaClient } from "@prisma/client";
import { S3Client } from "@aws-sdk/client-s3";
import ytdl from '@distube/ytdl-core';

// const agent = ytdl.createProxyAgent({
//   uri: process.env.PROXY_ENDPOINT ?? "",
// })

export function getVideoSteam(url: string, token: string) {
  return ytdl(url, {
    // agent,
    requestOptions: {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    }
  });
}

export const prisma = new PrismaClient();

export const S3 = new S3Client({
  region: "auto",
  endpoint: `https://0e3f711f1998a9ce7b9e3467d088988f.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.AWS_KEY ?? "",
    secretAccessKey: process.env.AWS_SECRET ?? "",
  },
});

export async function removeExistingIds(ids: string[], userId: number) {
  const videoExistsQuery = await prisma.video.findMany({
    where: {
      userId,
      platformIds: {
        hasSome: ids,
      },
    },
  });

  const existingIds: string[] = [];

  // If there are any existing videos, add their platformIds to the 'existingIds' array
  videoExistsQuery.forEach((video) => {
    ((video?.uploadedTo ?? []) as Prisma.JsonArray).forEach((platform) => {
      const platformId = (platform as any)?.platformId;
      if (ids.includes(platformId) && !existingIds.includes(platformId)) {
        existingIds.push(platformId);
      }
    });
  });

  return ids.filter((id) => !existingIds.includes(id));
}

export function parse(object: any) {
  return JSON.parse(JSON.stringify(object));
}

export async function refreshTokenFromProvider(providerId: number) {
  const provider = await prisma.provider.findUnique({
    where: {
      id: providerId,
    },
  });

  if (!provider) {
    throw new Error("Provider not found");
  }

  return refreshToken(provider.type, provider.refreshToken);
}

export async function uploadImage(url: string, userId: number) {
  const res = await fetch(`${process.env.API_BASE_URL}/images`, {
    method: "POST",
    body: JSON.stringify({
      userId,
      type: "thumbnail",
      url,
    }),
    headers: {
      'Authorization': `Trigger ${process.env.API_SECRET}`
    }
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  const json = await res.json();

  return json.link as string;
}

export async function refreshToken(
  type: "YOUTUBE" | "TIKTOK" | "INSTAGRAM",
  refreshToken: string,
) {
  let token: string;
  let expiresIn: number;
  let tokenType: string = "";
  switch (type) {
    case "YOUTUBE": {
      const response = await fetch(
        "https://www.googleapis.com/oauth2/v4/token",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            client_id: process.env.OAUTH_YOUTUBE_CLIENT_ID || "",
            client_secret: process.env.OAUTH_YOUTUBE_CLIENT_SECRET || "",
            refresh_token: refreshToken,
            grant_type: "refresh_token",
          }),
        },
      );
      const tokenData: any = await response.json();
      token = tokenData.access_token;
      expiresIn = tokenData.expires_in;
      tokenType = tokenData.token_type;
      break;
    }
    case "TIKTOK": {
      const response = await fetch(
        "https://open-api.tiktok.com/oauth/refresh_token",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            client_key: process.env.OAUTH_TIKTOK_CLIENT_ID || "",
            client_secret: process.env.OAUTH_TIKTOK_CLIENT_SECRET || "",
            refresh_token: refreshToken,
            grant_type: "refresh_token",
          }),
        },
      );
      const tokenData: any = await response.json();
      token = tokenData.data.access_token;
      expiresIn = tokenData.data.expires_in;
      tokenType = tokenData.data.token_type;
      break;
    }
    default:
      return undefined;
  }

  return {
    access_token: token,
    refresh_token: refreshToken,
    expires_in: expiresIn,
    token_type: tokenType,
  };
}

export function randomMac() {
  return "XX:XX:XX:XX:XX:XX".replace(/X/g, function () {
    return "0123456789ABCDEF".charAt(Math.floor(Math.random() * 16));
  });
}

export function ip6eui(prefix: string, mac: string) {
  return "".concat(
    prefix,
    ":",
    String(parseInt(mac.split(":")[0]) ^ 2),
    mac.split(":")[1],
    ":",
    mac.split(":")[2],
    "ff",
    ":",
    "fe",
    mac.split(":")[3],
    ":",
    mac.split(":")[4],
    mac.split(":")[5],
  );
}
