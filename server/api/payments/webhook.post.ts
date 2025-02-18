import { useServerStripe } from "#stripe/server";

const runtimeConfig = useRuntimeConfig();

const creatorPlanId = "prod_RnGS3IgxGxB6z3";

export default defineEventHandler(async (event) => {
  const stripe = await useServerStripe(event);
  const sig = getHeader(event, 'stripe-signature')
  const body = await readRawBody(event, false)

  if (!sig) {
    throw createError({
      statusCode: 400,
      statusMessage: "Stripe signature is required",
    });
  }

  if (!body) {
    throw createError({
      statusCode: 400,
      statusMessage: "Body is required",
    });
  }

  let stripeEvent;
  try {
    stripeEvent = stripe.webhooks.constructEvent(body, sig, runtimeConfig.private.stripeWebhookSecret);
  } catch (err: any) {
    throw createError({
      statusCode: 400,
      statusMessage: "Webhook Error: " + err.message,
    });
  }

  switch (stripeEvent.type) {
    case "customer.subscription.created": {
      const subscription = stripeEvent.data.object as any;
      const user = await prisma.user.findUnique({
        where: {
          stripeCustomerId: subscription.customer as string,
        },
      });

      if (!user) {
        throw createError({
          statusCode: 404,
          statusMessage: "User not found",
        });
      }

      const plan = subscription.items.data[0].price.product;

      if (plan === creatorPlanId) {
        await prisma.user.update({
          where: {
            id: user.id,
          },
          data: {
            plan: "CREATOR",
            stripePriceId: subscription.items.data[0].price.id,
            stripeSubscription: subscription.id,
          },
        });
      }
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = stripeEvent.data.object as any;
      const user = await prisma.user.findUnique({
        where: {
          stripeCustomerId: subscription.customer as string,
        },
      });

      if (!user) {
        throw createError({
          statusCode: 404,
          statusMessage: "User not found",
        });
      }

      const plan = subscription.items.data[0].price.product;

      if (plan === creatorPlanId) {
        await prisma.user.update({
          where: {
            id: user.id,
          },
          data: {
            plan: "FREE",
            stripePriceId: null,
            stripeSubscription: null,
          },
        });
      }
      break;
    }

    case "customer.subscription.updated": {
      const subscription = stripeEvent.data.object as any;
      const user = await prisma.user.findUnique({
        where: {
          stripeCustomerId: subscription.customer as string,
        },
      });

      if (!user) {
        throw createError({
          statusCode: 404,
          statusMessage: "User not found",
        });
      }

      const plan = subscription.items.data[0].price.product;

      if (plan === creatorPlanId) {
        await prisma.user.update({
          where: {
            id: user.id,
          },
          data: {
            stripePriceId: subscription.items.data[0].price.id,
            stripeSubscription: subscription.id,
          },
        });
      }
      break;
    }

    default:
      throw createError({
        statusCode: 400,
        statusMessage: "Invalid event type",
      });
  }
});