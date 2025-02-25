const authClient = useAuth();
const { data: session } = await authClient.useSession(useFetch);

export default async function () {
  return session;
}