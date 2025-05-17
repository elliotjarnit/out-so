import type { H3Event } from "h3";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { PrismaClient } from "@prisma/client";
import { username, twoFactor, oneTap, admin } from "better-auth/plugins";
import { stripe } from "@better-auth/stripe";
import Stripe from "stripe";
import { createClient } from 'redis';
import { createAuthMiddleware } from "better-auth/api";
//import * as geoip from 'geoip-country';

const assets = useStorage('assets:server')
const resend = useResend();
const runtimeConfig = useRuntimeConfig();
export const stripeClient = new Stripe(runtimeConfig.private.stripeSecret as string);
const prisma = new PrismaClient();
const redisClient = createClient({
  url: runtimeConfig.private.redisUrl,
});
let redisConnected = false;
if (!redisConnected && runtimeConfig.private.redisUrl) {
  redisClient.connect();
  redisConnected = true;
}

redisClient.on("error", function(error) {
   console.error(error);
});

// Comment out above and Uncomment below to run db:better-auth-generate
// const stripeClient = null;
// const prisma = null;
// const redisClient = null;
// const assets = null;
// const resend = null;
// const runtimeConfig = {
//   private: {
//     stripeWebhookSecret: "",
//     stripeSecret: "",
//     redisUrl: "",
//   },
//   public: {
//     env: "",
//   }
// };

export const auth = betterAuth({
  appName: "Out.so",
  plugins: [
    username({
      minUsernameLength: 1,
      maxUsernameLength: 40
    }),
    twoFactor(),
    admin(),
    oneTap({
      disableSignup: true,
    }),
    stripe({
      stripeClient,
      stripeWebhookSecret: runtimeConfig.private.stripeWebhookSecret as string,
      createCustomerOnSignUp: true,
      subscription: {
        enabled: true,
        plans: [
          {
            name: "creator",
            priceId: "price_1Qtfw1D3CU8AdNHnGSrIowkN",
            annualDiscountPriceId: "price_1QtgaoD3CU8AdNHnPEzNzoB9",
          },
        ],
        getCheckoutSessionParams: ({ user }) => {
          // Launch discount - 50% off
          let coupon = 'qY4hSyt2'
          
          // Testing discount - 100% off
          if (runtimeConfig.public.env === 'staging' || runtimeConfig.public.env === 'dev' || user.role === 'admin') {
            coupon = 'qY3g52Hd'
          }

          return {
            params: {
              discounts: [{
                coupon: coupon,
              }],
            }
          };
        }
      },
    }),
  ],
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/callback/:id") {
        const newSession = ctx.context.newSession;
        if (newSession?.user && !newSession.user.username) {
          let newUsername = newSession.user.name.replace(/\s/g, "").toLowerCase();

          // Check if username is already taken
          let existingUser = await prisma.user.findFirst({
            where: {
              username: newUsername,
            },
          });
          let attempts = 0;
          while (existingUser && attempts < 10) {
            attempts++;
            newUsername = newSession.user.name.replace(/\s/g, "").toLowerCase() + Math.floor(Math.random() * 1000);
            existingUser = await prisma.user.findFirst({
              where: {
                username: newUsername,
              },
            });
          }

          if (attempts >= 10) {
            throw new Error("Failed to generate unique username");
          }

          await prisma.user.update({
            where: {
              id: newSession.user.id,
            },
            data: {
              username: newUsername,
            },
          });
        }
      }
    }),
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          let location = "Unknown"
          if (session.ipAddress) {
            //location = geoip.lookup(session.ipAddress).name;
          }

          return {
            data: {
              ...session,
              location: location,
              lastLogin: new Date(),
            },
          };
        },
      },
    },
  },
  user: {
    changeEmail: {
      enabled: true,
      sendChangeEmailVerification: async ({ user, newEmail, url, token }, request) => {
        const verifyEmailHtml = await assets.getItem<string>(`verify-email.html`);
        let html = verifyEmailHtml || "";
        html = html.replace(/{{link}}/g, url);
        html = html.replace(/{{email}}/g, newEmail);

        await resend.emails.send({
          from: "Out.so <noreply@out.so>",
          to: [newEmail],
          subject: "Email change verification",
          // html,
          text: `Click this link to verify your email: ${url}`,
        });
      }
    },
    additionalFields: {
      setupCompleted: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      settings: {
        type: "string",
        required: false,
        defaultValue: JSON.stringify({
          notifications: {
            email: {
              newsletter: true,
              loginAttempts: true,
            },
            site: {
              resyncAccounts: true,
              tasks: true,
              completedImports: true,
              completedUploads: true,
              failedTasks: true,
            }
          }
        }),
        input: true,
      }
    },
  },
  session: {
    additionalFields: {
      location: {
        type: "string",
        required: false,
        input: false,
      },
      lastLogin: {
        type: "date",
        required: false,
        input: false,
      },
    },
  },
  secondaryStorage: runtimeConfig.private.redisUrl ? {
		get: async (key) => {
			const value = await redisClient.get(key);
			return value ? value : null;
		},
		set: async (key, value, ttl) => {
			if (ttl) await redisClient.set(key, value, { EX: ttl });
			else await redisClient.set(key, value);
		},
		delete: async (key) => {
			await redisClient.del(key);
		}
	} : undefined,
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      const resetPasswordHtml = await assets.getItem<string>(`reset-password.html`);
      let html = resetPasswordHtml || "";
      html = html.replace(/{{link}}/g, url);
      html = html.replace(/{{email}}/g, user.email);
      html = html.replace(/{{name}}/g, user.name);

      await resend.emails.send({
        from: "Out.so <noreply@out.so>",
        to: [user.email],
        subject: "Reset your password",
        // html,
        text: `Click this link to reset your password: ${url}`,
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user, url }) => {
      const verifyEmailHtml = await assets.getItem<string>(`verify-email.html`);
      let html = verifyEmailHtml || "";
      html = html.replace(/{{link}}/g, url);
      html = html.replace(/{{email}}/g, user.email);

      await resend.emails.send({
        from: "Out.so <noreply@out.so>",
        to: [user.email],
        subject: "Verify your email",
        // html,
        text: `Click this link to verify your email: ${url}`,
      });
    },
  },
  socialProviders: {
    google: {
      clientId:
        runtimeConfig?.private?.googleClientId ||
        process.env.NUXT_OAUTH_GOOGLE_CLIENT_ID || "",
      clientSecret:
        runtimeConfig?.private?.googleClientSecret ||
        process.env.NUXT_OAUTH_GOOGLE_CLIENT_SECRET || "",
    },
  },
});

export async function getUser(event: H3Event<Request>) {
  const session = await auth.api.getSession({
    headers: event.headers,
  });

  if (!session) {
    throw createError({
      statusMessage: "Unauthorized",
      statusCode: 401,
    });
  }

  return session.user;
}

export async function getUserPlan(event: H3Event<Request>): Promise<'free' | 'creator'> {
  const userSubscriptions = await auth.api.listActiveSubscriptions({
    headers: event.headers,
  });

  if (!userSubscriptions || userSubscriptions.length === 0) {
    return 'free';
  }

  const activeSub = userSubscriptions.find(
    sub => sub.status === "active" || sub.status === "trialing"
  );

  if (activeSub?.plan === "creator") {
    return 'creator';
  }

  return 'free';
}
