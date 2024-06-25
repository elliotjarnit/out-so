async function refreshToken(id: string) {
  return null;
}

export async function addAccessToken(id: string, token: string, expiresIn: number) {
  const now = Date.now()
  // Check if exists
  await hubKV().set(`pat:${id}`, {
    token,
    expires: new Date(now + expiresIn * 1000).toISOString(),
  })
}

export async function getAccessToken(id: string) {
  // Get from KV and check if expired
  const now = Date.now()
  let token: any = await hubKV().get(`pat:${id}`)

  if (!token || new Date(token.expires) < new Date(now)) {
    token = await refreshToken(id)
  }
  return token;
}

export async function removeAccessToken(id: string) {
  return await hubKV().del(`pat:${id}`)
}
