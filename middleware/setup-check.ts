export default defineNuxtRouteMiddleware(async (to) => {
  const session = await useUserSession()
  if (session) {
    if (!session.value.user.setupCompleted) {
      if (to.path !== "/setup") {
        return navigateTo('/setup');
      }
    }
  }
});
