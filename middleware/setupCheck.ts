export default defineNuxtRouteMiddleware(async (to, from) => {
  const { user } = useUserSession()
  if (user.value) {
    if (!user.value.setupCompleted) {
      if (to.path !== "/setup") {
        return navigateTo('/setup');
      }
    }
  }
});
