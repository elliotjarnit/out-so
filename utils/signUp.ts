export default async function (details: { username: string, email: string, password: string }) {
  const auth = useAuth();
  return await auth.signUp(details);
}
