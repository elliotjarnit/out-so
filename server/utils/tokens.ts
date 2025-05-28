const runtimeConfig = useRuntimeConfig();

async function refreshToken(id: string) {
  const provider = await prisma.provider.findFirst({
    where: {
      id: id,
    },
  });
  if (!provider) {
    return undefined;
  }

  let token: string;
  let expiresIn: number;
  switch (provider.type) {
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
            refresh_token: await decryptToken(provider.refreshToken),
            grant_type: "refresh_token",
          }),
        },
      );
      if (!response.ok) {
        console.log(await response.json());
      }
      const tokenData: any = await response.json();
      token = tokenData.access_token;
      expiresIn = tokenData.expires_in;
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
            refresh_token: await decryptToken(provider.refreshToken),
            grant_type: "refresh_token",
          }),
        },
      );
      if (!response.ok) {
        console.log(await response.json());
      }
      const tokenData: any = await response.json();
      token = tokenData.data.access_token;
      expiresIn = tokenData.data.expires_in;
      break;
    }
    case "INSTAGRAM": {
      // Instagram uses long-lived access tokens that don't need regular refresh
      // However, we'll implement the token exchange to get a long-lived token
      const params = new URLSearchParams({
        grant_type: "ig_exchange_token",
        client_secret: process.env.OAUTH_INSTAGRAM_CLIENT_SECRET || "",
        access_token: await decryptToken(provider.refreshToken),
      });
      const response = await fetch(
        `https://graph.instagram.com/access_token?${params.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      if (!response.ok) {
        console.log(await response.json());
      }
      const tokenData: any = await response.json();
      token = tokenData.access_token;
      // Instagram long-lived tokens expire in 60 days
      expiresIn = 5184000; // 60 days in seconds
      break;
    }
    default:
      return undefined;
  }

  await addAccessToken(id, token, expiresIn);
  return {
    access_token: token,
    refresh_token: await decryptToken(provider.refreshToken),
    expires_in: expiresIn,
  };
}

export async function addAccessToken(
  id: string,
  token: string,
  expiresIn: number,
) {
  const now = Date.now() - 60000;
  const encrypted = await encryptToken(token);
  let expires = new Date(now + 3600000);
  if (expiresIn) {
    expires = new Date(now + expiresIn * 1000)
  }
  await useStorage<{ token: string; expires: string }>("pat").setItem(id, {
    token: encrypted,
    expires: expires.toISOString(),
  });
  return token;
}

export async function getAccessToken(id: string) {
  // Get from KV and check if expired
  const now = Date.now();
  const tokenData = await useStorage<{ token: string; expires: string }>(
    "pat",
  ).getItem(id);
  let token: string | undefined = "";
  if (tokenData) {
    token = await decryptToken(tokenData.token);
  }
  const tokenExpired = !tokenData || new Date(tokenData.expires || now).getTime() <= now;
  if (!token || tokenExpired) {
    const refreshData = await refreshToken(id);
    token = refreshData?.access_token;
  }
  return token;
}

export async function getAccessAndRefreshToken(id: string) {
  const provider = await prisma.provider.findFirst({
    where: {
      id: id,
    },
  });
  if (!provider) {
    return undefined;
  }

  const token = await getAccessToken(id);
  return {
    access_token: token,
    refresh_token: await decryptToken(provider.refreshToken),
  };
}

export async function removeAccessToken(id: string) {
  return await useStorage<{ token: string; expires: string }>("pat").removeItem(
    `${id}`,
  );
}

const key = runtimeConfig.private.oauthEncryptionKey;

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
