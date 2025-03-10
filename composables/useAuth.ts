import { createAuthClient } from "better-auth/vue";
import {
  inferAdditionalFields,
  usernameClient,
} from "better-auth/client/plugins";
import { stripeClient } from "@better-auth/stripe/client";
import type { auth } from "~/server/utils/auth";

export default function () {
  return createAuthClient({
    plugins: [
      usernameClient(),
      inferAdditionalFields<typeof auth>(),
      stripeClient({
        subscription: true,
      }),
    ],
  });
}
