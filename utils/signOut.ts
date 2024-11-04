export default async function () {
  await fetch("/api/auth/signout", {
    method: "POST",
  })
  window.location.reload();
}
