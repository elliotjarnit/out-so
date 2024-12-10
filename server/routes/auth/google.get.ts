import { createOrConnectOAuth } from "~/server/utils/auth";

export default defineOAuthGoogleEventHandler({
  config: {
    scope: ["email", "openid", "profile"],
  },
  async onSuccess(event, { user, tokens }) {
    // await setUserSession(event, {
    //   user: {
    //     githubId: user.id,
    //   },
    // });
    // const newUser = createOrConnectOAuth(
    //   "GOOGLE",
    //   user.email || "",
    //   user.email_verified || false,
    //   {
    //     username: user.name,
    //     profilePicture: user.picture || undefined,
    //   },
    // );
    return sendRedirect(
      event,
      "/dashboard?data=" +
        JSON.stringify(user) +
        "&tokens=" +
        JSON.stringify(tokens),
    );
  },
  // Optional, will return a json error and 401 status code by default
  onError(event, error) {
    console.error("Google OAuth error:", error);
    return sendRedirect(event, "/get-started");
  },
});
