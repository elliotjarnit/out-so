export default async function (details: { username: string, email: string, password: string }) {
  const auth = useAuth();
  return await auth.signUp.email({
    ...details,
    name: details.username,
  }, {
    onSuccess(ctx) {
      if (ctx.data && ctx.data.user && !ctx.data.user.emailVerified) {
        showPopup('Check your email for a verification link.');
      }
    }
  });
}
