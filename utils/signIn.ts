export default async function (credentials: { username: string, password: string } | { email: string, password: string }) {
  try {
    await fetchWithAuth("/api/auth/signin", {
      method: "POST",
      body: credentials,
    });
    window.location.reload();
  } catch (error) {
    return error.statusMessage
  }
}
