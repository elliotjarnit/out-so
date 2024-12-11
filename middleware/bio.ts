export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) {
    if (!(to.params.user as string).startsWith("@")) {
      throw createError({
        statusCode: 404,
        statusMessage: "Page not found",
      });
    }
  }
});
