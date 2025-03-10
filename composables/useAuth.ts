import { createAuthClient } from "better-auth/vue";
import {
  inferAdditionalFields,
  usernameClient,
  twoFactorClient,
  oneTapClient,
} from "better-auth/client/plugins";
import { stripeClient } from "@better-auth/stripe/client";
import type { auth } from "~/server/utils/auth";

const runtimeConfig = useRuntimeConfig();

export default function () {
  return createAuthClient({
    plugins: [
      usernameClient(),
      inferAdditionalFields<typeof auth>(),
      twoFactorClient({
        onTwoFactorRedirect() {
          navigateTo("/2fa");
        },
      }),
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
