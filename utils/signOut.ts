export default async function () {
  return await fetch("/api/auth/signout", {
    method: "POST",
  })
}
