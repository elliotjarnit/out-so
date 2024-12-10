export default defineOAuthGoogleEventHandler({
  config: {
    scope: ["email", "openid", "profile"],
  },
  async onSuccess(event, { user }) {
    // await setUserSession(event, {
    //   user: {
    //     githubId: user.id,
    //   },
    // });
    console.log(user);
    return sendRedirect(event, "/dashboard?data=" + JSON.stringify(user));
  },
  // Optional, will return a json error and 401 status code by default
  onError(event, error) {
    console.error("Google OAuth error:", error);
    return sendRedirect(event, "/get-started");
  },
});
