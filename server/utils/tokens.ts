const accessTokens: { id: string, token: string, expires: string }[] = []

export function addAccessToken(id: string, token: string, expires: string) {
  accessTokens.push({ id, token, expires })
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
