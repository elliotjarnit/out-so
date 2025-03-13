import { createAuthClient } from "better-auth/vue";
import {
  inferAdditionalFields,
  usernameClient,
  twoFactorClient,
  oneTapClient,
} from "better-auth/client/plugins";
import { stripeClient } from "@better-auth/stripe/client";
import type { auth } from "~/server/utils/auth";

export default function () {
  const runtimeConfig = useRuntimeConfig();
  return createAuthClient({
    plugins: [
      usernameClient(),
      inferAdditionalFields<typeof auth>(),
      twoFactorClient({
        onTwoFactorRedirect() {
          window.location.href = "/2fa";
        },
      }),
      // @ts-ignore
      stripeClient({
        subscription: true,
      }),
      oneTapClient({
        clientId: runtimeConfig?.public?.oauthGoogleClientId || "",
        autoSelect: true,
        cancelOnTapOutside: true,
        context: "signin",
      }),
    ],
  });
}
