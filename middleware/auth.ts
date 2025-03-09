export default defineNuxtRouteMiddleware(async () => {
  const session = await useUserSession()
  if (!session.value || !session.value.user) {
    return navigateTo('/get-started');
  }
});
