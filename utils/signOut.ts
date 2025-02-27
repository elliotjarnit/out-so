export default async function () {
  const auth = useAuth();
  await auth.signOut({
    fetchOptions: {
      onSuccess: () => {
        navigateTo("/login");
      },
    },
  });
}
