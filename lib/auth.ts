import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { PrismaClient } from "@prisma/client";
import { username, twoFactor } from "better-auth/plugins";

const prisma = new PrismaClient();
let resend: any = {
  emails: {
    send: async (...args: any) => {}
  }
}
let runtimeConfig: any = {};
if (import.meta.server) {
  resend = useResend();
  runtimeConfig = useRuntimeConfig();
}

export const auth = betterAuth({
  plugins: [
    username(),
    twoFactor({
      issuer: "Out.so"
    })
  ],
  database: prismaAdapter(prisma, {
    provider: "postgresql"
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({user, url, token}, request) => {
      await resend.emails.send({
        from: "Out.so <noreply@out.so>",
        to: [user.email],
        subject: "Reset your password",
        text: `Click this link to reset your password: ${url}`
      });
    }
  },
  emailVerification: {
    sendVerificationEmail: async ( { user, url, token }, request) => {
      await resend.emails.send({
        from: "Out.so <noreply@out.so>",
        to: [user.email],
        subject: "Verify your email",
        text: `Click this link to verify your email: ${url}`
      });
    },
  },
  socialProviders: {
    google: {
      clientId: runtimeConfig?.private?.googleClientId || process.env.NUXT_OAUTH_GOOGLE_CLIENT_ID,
      clientSecret: runtimeConfig?.private?.googleClientSecret || process.env.NUXT_OAUTH_GOOGLE_CLIENT_SECRET
    },
  },
})