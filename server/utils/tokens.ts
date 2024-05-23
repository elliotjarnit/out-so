const accessTokens: { id: string, token: string, expires: string }[] = []

function expireTokens() {
  const now = Date.now()
  const expiredTokens = accessTokens.filter(token => now >= new Date(token.expires).getTime())
  expiredTokens.forEach(token => removeAccessToken(token.id))
}

// Expire tokens every hour
setInterval(expireTokens, 1000 * 60 * 60)

export function addAccessToken(id: string, token: string, expiresIn: string) {
  const now = Date.now()
  // Check if exists
  const existingToken = accessTokens.find(token => token.id === id)
  if (existingToken) {
    existingToken.token = token
    existingToken.expires = new Date(now + new Date(expiresIn).getTime()).toISOString()
    return
  }
  accessTokens.push({ id, token, expires: new Date(now + new Date(expiresIn).getTime()).toISOString()})
}

export function getAccessToken(id: string) {
  const token = accessTokens.find(token => token.id === id)
  if (token && Date.now() < new Date(token.expires).getTime()) {
    return token.token
  } else if (token) {
    removeAccessToken(id)
  }
  return null
}

export function removeAccessToken(id: string) {
  const index = accessTokens.findIndex(token => token.id === id)
  accessTokens.splice(index, 1)
}
