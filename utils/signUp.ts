export default async function (details: { username: string, email: string, password: string }) {
  await fetchWithAuth("/api/auth/reg", {
    method: "POST",
    body: details
  })
  window.location.reload();
}
