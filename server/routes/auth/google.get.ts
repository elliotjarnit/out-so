import { createOrConnectOAuth } from "~/server/utils/auth";
import { DateTime } from "luxon";

export default defineOAuthGoogleEventHandler({
  config: {
    scope: ["email", "openid", "profile"],
  },
  async onSuccess(event, { user }) {
    const newUser = await createOrConnectOAuth(
      "GOOGLE",
      user.email || "",
      user.email_verified || false,
      {
        username: user.name,
        profilePicture: user.picture || undefined,
        accountId: user.sub,
      },
    );

    await replaceUserSession(event, {
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        setupCompleted: newUser.setupCompleted,
        emailVerified: newUser.emailVerified,
        profilePicture: newUser.profilePicture || undefined,
      },
      loggedInAt: DateTime.now(),
    });

    if (!newUser.emailVerified) {
      await sendVerificationEmail(newUser.email, newUser.id);
    }

    return sendRedirect(event, "/dashboard");
  },
  // Optional, will return a json error and 401 status code by default
  onError(event, error) {
    console.error("Google OAuth error:", error);
    return sendRedirect(event, "/get-started");
  },
});
