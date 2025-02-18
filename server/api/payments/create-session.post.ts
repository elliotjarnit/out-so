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

  if (!userObj?.stripeCustomerId) {
    const stripeCustomer = await stripe.customers.create({
      email: user.email,
    });

    userObj = await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        stripeCustomerId: stripeCustomer.id,
      },
    });
  }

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

  let discounts = [
    // Launch discount - 50% off
    {
      coupon: 'qY4hSyt2',
    },
  ];

  if (runtimeConfig.public.baseURL.includes('dev.out.so')) {
    // Dev discount - 100% off
    discounts = [
      {
        coupon: 'qY3g52Hd',
      }
    ]
  }


  const session = await stripe.checkout.sessions.create({
    discounts,
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    customer: userObj?.stripeCustomerId || undefined,
    mode: 'subscription',
    success_url: runtimeConfig.public.baseURL + '/payments/success',
    cancel_url: runtimeConfig.public.baseURL + '/payments/cancel',
    automatic_tax: {
      enabled: true
    }
  });

  if (!session || !session.url) {
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to create session",
    });
  }

  return {
    url: session.url,
  }
});
