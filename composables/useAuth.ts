import { createAuthClient } from "better-auth/vue";
import { usernameClient } from "better-auth/client/plugins"
import { auth } from '~/server/utils/auth';

export default function() {
  return createAuthClient({
    plugins: [
      usernameClient()
    ]
  });
}