import type { Prisma } from "@prisma/client";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function removeExistingIds(ids: string[]) {
  const videoExistsQuery = await prisma.video.findMany({
    where: {
      uploadedTo: {
        path: ["$[*].platformId"],
        array_contains: [...ids],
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
