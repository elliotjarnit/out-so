import type { Prisma } from "@prisma/client";
import { PrismaClient } from "@prisma/client";
import { S3Client } from "@aws-sdk/client-s3";
import ytdl from '@distube/ytdl-core';
import { HttpsProxyAgent } from "https-proxy-agent";
import fetch from "node-fetch";
import type { Readable } from "node:stream";

let ytdlProxyAgent: ytdl.Agent | undefined;
if (process.env.PROXY_ENDPOINT) ytdlProxyAgent = ytdl.createProxyAgent({uri: process.env.PROXY_ENDPOINT ?? ""})

let proxyAgent: HttpsProxyAgent<any> | undefined;
if (process.env.PROXY_ENDPOINT) proxyAgent = new HttpsProxyAgent(process.env.PROXY_ENDPOINT ?? "");

const headers = {
  "Accept": "*/*",
  "Content-Type": "application/json",
  "Origin": "https://loader.fo/en/",
  "Referer": "https://loader.fo/",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3",
  "Sec-Ch-Ua": "\"Not(A:Brand\";v=\"99\", \"Brave\";v=\"133\", \"Chromium\";v=\"133\""
}

export async function getVideo(url: string, token: string): Promise<Readable> {
  if (url.includes("youtube.com")) {
    const converterURL = `https://p.oceansaver.in/ajax/download.php?copyright=0&format=1080&url=${url}`;

    const videoConverter = await fetch(converterURL, {
      method: "GET",
      headers,
      agent: proxyAgent
    })

    const json: any = await videoConverter.json();
    if (json.success) {
      return new Promise(async (resolve, reject) => {
        const interval = setInterval(async () => {
          try {
            const url = `https://p.oceansaver.in/ajax/progress.php?id=${json.id}`;
            const progress = await fetch(url, {
              method: "GET",
              headers,
              // agent: proxyAgent
            });
            const progressJson: any = await progress.json();
            if (progressJson.text === 'Finished') {
              clearInterval(interval);
              const downloadHeaders: any = {
                ...headers,
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8"
              }
              delete downloadHeaders["Content-Type"];

              const video = await fetch(progressJson["download_url"], {
                headers: downloadHeaders
              });
              
              if (!video.headers.get("content-type")?.includes("video")) {
                reject("Failed to download video");
              }

              resolve(video.body as Readable);
            }
          } catch (error) {
            clearInterval(interval);
            reject(error);
          }
        }, 2500);
      });
    }
  }

  return ytdl(url, {
    agent: ytdlProxyAgent,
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

export async function removeExistingIds(ids: string[], userId: string) {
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

export async function uploadImage(url: string, userId: string) {
  const body = {
    userId,
    type: "thumbnail",
    url,
  };

  console.log(body);

  const res = await fetch(`${process.env.API_BASE_URL}/images`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: {
      'Authorization': `Trigger ${process.env.API_SECRET}`
    }
  });
  if (!res.ok) {
    console.error(await res.text());
    return undefined;
  }
  const json: any = await res.json();
  return json.link as string;
}

export function extractHashtags(description: string): string[] {
  const hashtagRegex = /#([\w\u00C0-\u017F]+)/g;
  const matches = description.match(hashtagRegex);
  if (!matches) return [];
  return matches.map(tag => tag.substring(1));
}

export function removeHashtags(description: string): string {
  const hashtagRegex = /#[\w\u00C0-\u017F]+\s*/g; 
  return description.replace(hashtagRegex, '').trim();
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
