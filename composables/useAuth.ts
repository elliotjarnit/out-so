import { createAuthClient } from "better-auth/vue";
import { usernameClient } from "better-auth/client/plugins"

export default function() {
  return createAuthClient({
    plugins: [
      usernameClient()
    ]
  });
}