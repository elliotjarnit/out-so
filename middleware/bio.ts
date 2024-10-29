export default defineNuxtRouteMiddleware(async (to, from) => {
    if (import.meta.server) {
        if (!(to.params.user as string).startsWith('@')) {
            return navigateTo('/')
        }
    }
});
