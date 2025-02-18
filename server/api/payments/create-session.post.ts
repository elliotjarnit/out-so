import { useServerStripe } from "#stripe/server";
const subs: any = {
  "creator": "price_1Qtfw1D3CU8AdNHnGSrIowkN",
  "creator_yearly": "price_1QtgaoD3CU8AdNHnPEzNzoB9",
}

const runtimeConfig = useRuntimeConfig();

export default defineEventHandler(async (event) => {
  const user = await getUser(event);
  const stripe = await useServerStripe(event);
  const body = await readBody(event);

  let userObj = await prisma.user.findUnique({
    where: {
      id: user.id,
    }
  });

  if (!body?.subscription) {
    throw createError({
      statusCode: 400,
      statusMessage: "Subscription is required",
    });
  }

  const priceId = subs[body.subscription]

  if (!priceId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid subscription",
    });
  }

  const session = await stripe.checkout.sessions.create({
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    // Launch discount - 50% off
    discounts: [
      {
        coupon: 'qY4hSyt2',
      },
    ],
    customer: userObj?.stripeCustomerId || undefined,
    mode: 'subscription',
    success_url: runtimeConfig.public.baseURL + '/payments/success',
    cancel_url: runtimeConfig.public.baseURL + '/payments/cancel',
  });

  console.log(session);

  if (!session || !session.url) {
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to create session",
    });
  }

  if (session.customer !== userObj?.stripeCustomerId) {
    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        stripeCustomerId: session.customer as string,
      }
    });
  }

  return {
    url: session.url,
  }
});