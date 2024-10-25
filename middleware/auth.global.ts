export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) {
    const user = useUser();
    const data: any = await useRequestFetch()("/api/users/me");
    if (data) {
      user.value = data;
    }
  }
});