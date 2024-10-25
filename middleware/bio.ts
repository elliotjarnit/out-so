export default defineNuxtRouteMiddleware(async () => {
    if (import.meta.server) {
        const route = useRoute();

        if (!(route.params.user as string).startsWith('@')) {
            return navigateTo('/')
        }
    }
});