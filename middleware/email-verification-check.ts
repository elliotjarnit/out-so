export default defineNuxtRouteMiddleware(async (to) => {
  const session = await useUserSession()
  if (session.value.user) {
    if (!session.value.user.emailVerified) {
      if (to.path !== "/verify-email") {
        return navigateTo('/verify-email');
      }
    }
  }
});
