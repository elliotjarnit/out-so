export default async function (credentials: { username: string, password: string } | { email: string, password: string }) {
  await fetchWithAuth("/api/auth/signin", {
    method: "POST",
    body: credentials,
  });
  window.location.reload();
}
