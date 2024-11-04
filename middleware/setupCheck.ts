export default defineNuxtRouteMiddleware(async (to, from) => {
  const auth = useAuth();
  console.log('setupCheck', auth.data.value);
  if (auth.data.value) {
    if (!auth.data.value.user.setupCompleted) {
      if (to.path !== "/setup") {
        return navigateTo('/setup');
      }
    }
  }
});
