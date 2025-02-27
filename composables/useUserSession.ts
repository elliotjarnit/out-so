export default async function () {
  const authClient = useAuth();
  const { data: session } = await authClient.useSession(useFetch);
  return session;
}