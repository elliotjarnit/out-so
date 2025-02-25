export default defineNuxtRouteMiddleware(async () => {
  const session = await useUserSession();
  if (!session.value) {
    return navigateTo('/get-started');
  }
});
