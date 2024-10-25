export default defineNuxtRouteMiddleware(async () => {
    const route = useRoute();
    const router = useRouter();

    if (!(route.params.user as string).startsWith('@')) {
        return router.push('/')
    }
});