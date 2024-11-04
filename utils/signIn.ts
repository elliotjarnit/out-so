export default async function (credentials: { username: string, password: string } | { email: string, password: string }) {
  return await fetchWithAuth("/api/auth/signin", {
    method: "POST",
    body: credentials,
  })
}
