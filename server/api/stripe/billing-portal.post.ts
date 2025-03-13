export default defineEventHandler(async (event) => {
    const user = await getUser(event);
    const runtimeConfig = useRuntimeConfig();
    const customerId = user.stripeCustomerId;

    if (!customerId) {
        throw createError({
            statusCode: 400,
            statusMessage: 'User does not have a Stripe customer ID',
        })
    }

    try {
        const session = await stripeClient.billingPortal.sessions.create({
            customer: customerId,
            return_url: runtimeConfig?.public?.baseURL + '/dashboard',
        })

        return {
            url: session.url,
        }
    } catch (error) {
        console.log(error)
        throw createError({
            statusCode: 500,
            statusMessage: 'Failed to create billing portal session',
        })
    }
})