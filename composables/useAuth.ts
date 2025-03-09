import { createAuthClient } from "better-auth/vue";
import { inferAdditionalFields, usernameClient } from "better-auth/client/plugins";
import { auth } from '~/server/utils/auth';

export default function() {
  return createAuthClient({
    plugins: [
      usernameClient(),
      inferAdditionalFields<typeof auth>()
    ]
  });
}