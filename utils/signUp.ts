export default async function (details: { username: string, email: string, password: string }) {
  const user = await fetchWithAuth("/api/auth/reg", {
    method: "POST",
    body: details
  })
  await navigateTo("/dashboard");
  return user;
}
