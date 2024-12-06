export default defineNuxtRouteMiddleware(async (to) => {
  const { user } = useUserSession()
  if (user.value) {
    if (!user.value.emailVerified) {
      if (to.path !== "/verify-email") {
        return navigateTo('/verify-email');
      }
    }
  }
});
