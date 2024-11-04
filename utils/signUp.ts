export default async function (details: { username: string, email: string, password: string }) {
  return await fetchWithAuth("/api/auth/reg", {
    method: "POST",
    body: details
  })
}
