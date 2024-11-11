export default defineNuxtRouteMiddleware(async (to) => {
    if (import.meta.server) {
        if (!(to.params.user as string).startsWith('@')) {
            return navigateTo('/')
        }
    }
});
