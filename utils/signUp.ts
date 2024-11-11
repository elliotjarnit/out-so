export default async function (details: { username: string, email: string, password: string }) {
  await fetchWithAuth("/api/auth/signup", {
    method: "POST",
    body: details
  })
  window.location.reload();
}
