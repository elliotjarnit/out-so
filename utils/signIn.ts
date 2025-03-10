export default async function (
  credentials:
    | { username: string; password: string }
    | { email: string; password: string },
) {
  const auth = useAuth();
  if ("username" in credentials) {
    return await auth.signIn.username(credentials, {
      onError: (ctx) => {
        if (ctx.error.status === 403) {
          showPopup("Check your email for a verification link.");
        }
      },
      onSuccess: () => {
        navigateTo("/dashboard");
      },
    });
  } else {
    return await auth.signIn.email(credentials, {
      onError: (ctx) => {
        if (ctx.error.status === 403) {
          showPopup("Check your email for a verification link.");
        }
      },
      onSuccess: () => {
        navigateTo("/dashboard");
      },
    });
  }
}
