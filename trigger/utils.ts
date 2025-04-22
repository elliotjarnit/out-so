import type { Prisma } from "@prisma/client";
import { PrismaClient } from "@prisma/client";
import { S3Client } from "@aws-sdk/client-s3";
import { HttpsProxyAgent } from "https-proxy-agent";
import fetch from "node-fetch";
import type { Readable } from "node:stream";
import { JSDOM } from "jsdom";
import { logger } from "better-auth";
import * as tiktok from '@tobyg74/tiktok-api-dl';
import { wait } from '@trigger.dev/sdk/v3';

let proxyAgent: HttpsProxyAgent<any> | undefined;
if (process.env.PROXY_ENDPOINT) proxyAgent = new HttpsProxyAgent(process.env.PROXY_ENDPOINT ?? "");

const headersYT = {
  "Accept": "*/*",
  "Content-Type": "application/json",
  "Origin": "https://loader.fo/en/",
  "Referer": "https://loader.fo/",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3",
  "Sec-Ch-Ua": "\"Not(A:Brand\";v=\"99\", \"Brave\";v=\"133\", \"Chromium\";v=\"133\""
}

const headersTT = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3",
  "Accept-Language": "en-US,en;q=0.5",
  "Accept-Encoding": "gzip, deflate, br",
  "Connection": "keep-alive"
}

let snapDouyinToken = '';

async function fetchSnapDouyinToken() {
  logger.info("Fetching SnapDouyin token");
  const url = "https://snapdouyin.app/";

  const pageFetch = await fetch(url, {
    method: "GET",
    headers: headersTT,
    agent: proxyAgent
  })

  const page = await pageFetch.text();
  const dom = new JSDOM(page);

  // Find element with id "token"
  const token = dom.window.document.querySelector("#token")?.getAttribute("value");
  if (token) {
    snapDouyinToken = token[1];
  } else {
    throw new Error("Failed to fetch SnapDouyin token");
  }
}

function calculateSnapdouyinHash(url: string) {
  return btoa(url) + (url.length + 1_000) + btoa('aio-dl');
}

export async function getVideo(url: string, quality: '1080p' | '4k' = "1080p"): Promise<Readable | null> {
  if (proxyAgent) {
    console.log("Using proxy agent");
  }
  if (url.includes("youtube.com")) {
    let qualityFetch = '';
    if (quality === "1080p") qualityFetch = "1080";
    const converterURL = `https://p.oceansaver.in/ajax/download.php?copyright=0&format=${qualityFetch}&url=${url}`;

    const videoConverter = await fetch(converterURL, {
      method: "GET",
      headers: headersYT,
      agent: proxyAgent
    })

    const json: any = await videoConverter.json();
    if (json.success) {
      return new Promise(async (resolve, reject) => {
        let running = true;
        while (running) {
          wait.for({
            minutes: 1
          })
          try {
            const url = `https://p.oceansaver.in/ajax/progress.php?id=${json.id}`;
            const progress = await fetch(url, {
              method: "GET",
              headers: headersYT,
              agent: proxyAgent
            });
            const progressJson: any = await progress.json();
            if (progressJson.text === 'Finished') {
              running = false;
              const downloadHeaders: any = {
                ...headersYT,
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
            running = false;
            reject(error);
          }
        }
      });
    }
  } else if (url.includes("tiktok.com")) {
    const download = await tiktok.Downloader(url, {
      version: "v3",
      proxy: process.env.PROXY_ENDPOINT,
    })
    
    if (download.status !== 'success') {
      throw new Error("Failed to download video");
    }

    const videoUrl = download.result?.videoHD || (download.result as any)?.videoSD;

    const video = await fetch(videoUrl, {
      headers: {
        ...headersTT,
        "Accept": "*/*"
      },
    });

    return video.body as Readable;

    // if (!snapDouyinToken) {
    //   await fetchSnapDouyinToken();
    // }

    // let triesLeft = 3;
    // let ok = false;
    // let json: any = null;
    // while (triesLeft > 0 && !ok) {
    //   triesLeft--;
    //   const converterURL = 'https://snapdouyin.app/wp-json/mx-downloader/video-data/';
    //   const hash = calculateSnapdouyinHash(url);

    //   const params = new URLSearchParams();
    //   params.append("url", url);
    //   params.append("hash", hash);
    //   params.append("token", snapDouyinToken);

    //   const videoConverter = await fetch(converterURL, {
    //     method: "POST",
    //     headers: {
    //       ...headersTT,
    //       "Content-Type": "application/x-www-form-urlencoded"
    //     },
    //     body: params,
    //     // agent: proxyAgent,
    //     redirect: 'follow'
    //   });

    //   if (!videoConverter.ok) {
    //     await fetchSnapDouyinToken();
    //     continue;
    //   }

    //   json = await videoConverter.json();

    //   if (!json.medias) {
    //     await fetchSnapDouyinToken();
    //     continue;
    //   }

    //   ok = true;
    // }

    // if (!ok) {
    //   throw new Error("Failed to fetch video");
    // }

    // let medias = json.medias;
    // // No watermark
    // medias.filter((media: any) => media.quality !== 'watermark');
    // // Videos only
    // medias = medias.filter((media: any) =>  media.videoAvailable && media.audioAvailable);

    // if (quality === "1080p") {
    //   if (medias.find((media: any) => media.quality === "hd")) {
    //     medias = medias.filter((media: any) => media.quality === "hd");
    //   } else {
    //     medias = medias.filter((media: any) => media.quality === "sd");
    //   }
    // }

    // const videoUrl = medias[0].url;

    // const video = await fetch(videoUrl, {
    //   headers: {
    //     ...headersTT,
    //     "Accept": "*/*"
    //   },
    // });

    // if (!video.headers.get("content-type")?.includes("video")) {
    //   console.log(videoUrl);
    //   console.error(video.headers.get("content-type"));
    //   console.error(await video.text());
    //   throw new Error("Failed to download video");
    // }
    // return video.body as Readable;
  }

  return null;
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
  const remoteVideos = await prisma.videoRemoteLocation.findMany({
    where: {
      platformId: {
        in: ids,
      },
    }
  });

  const existingIds: string[] = [];

  // If there are any existing videos, add their platformIds to the 'existingIds' array
  remoteVideos.forEach((video) => {
    const platformId = video.platformId;
    if (ids.includes(platformId) && !existingIds.includes(platformId)) {
      existingIds.push(platformId);
    }
  });

  return ids.filter((id) => !existingIds.includes(id));
}

export function parse(object: any) {
  return JSON.parse(JSON.stringify(object));
}

export async function refreshTokenFromProvider(providerId: string) {
  const provider = await prisma.provider.findUnique({
    where: {
      id: providerId,
    },
  });

  if (!provider) {
    throw new Error("Provider not found");
  }

  return refreshToken(provider.type, await decryptToken(provider.refreshToken));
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

const key = process.env.OAUTH_ENCRYPTION_KEY || "default";

export async function encryptToken(token: string) {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    Buffer.from(key, "base64"),
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"],
  );
  const iv = crypto.getRandomValues(new Uint8Array(12)); // Generate a random initialization vector
  const encrypted = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    cryptoKey,
    new TextEncoder().encode(token), // Encode the token string to Uint8Array
  );

  // Combine IV and encrypted data into one buffer
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encrypted), iv.length);

  return btoa(String.fromCharCode(...combined));
}

export async function decryptToken(encryptedToken: string) {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    Buffer.from(key, "base64"),
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"],
  );
  let combinedBuffer: Uint8Array;
  try {
    combinedBuffer = Uint8Array.from(atob(encryptedToken), (c) =>
      c.charCodeAt(0),
    );
  } catch (e) {
    console.error("Failed to decode base64 string, returning original token");
    return encryptedToken;
  }

  const iv = combinedBuffer.slice(0, 12);
  const encryptedData = combinedBuffer.slice(12);

  const decrypted = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    cryptoKey,
    encryptedData,
  );

  return new TextDecoder().decode(decrypted);
}
