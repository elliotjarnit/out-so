export default async function (credentials: { username: string, password: string } | { email: string, password: string }) {
  const user = await fetchWithAuth("/api/auth/signin", {
    method: "POST",
    body: credentials,
  });
  await navigateTo("/dashboard");
  return user;
}
