export default async function () {
  await fetch("/api/auth/signout", {
    method: "POST",
  })
  await navigateTo("/login");
  return null;
}
