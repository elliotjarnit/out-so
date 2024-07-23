export default defineNuxtRouteMiddleware(async () => {
  const user = useUser();
  const data: any = await useRequestFetch()("/api/users/me");
  if (data) {
    user.value = data;
  }
});
