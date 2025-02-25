export default async function (credentials: { username: string, password: string } | { email: string, password: string }) {
  const auth = useAuth();
  if ("username" in credentials) {
    return await auth.signIn.username(credentials);
  } else {
    return await auth.signIn.email(credentials);
  }
}
