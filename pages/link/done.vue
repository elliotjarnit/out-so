<script setup lang="ts">
const route = useRoute();
const router = useRouter();

const code = route.query.code as string;
const state = route.query.state as string;
const error = route.query.error as string;

if (error) {
  showPopup("Error linking account", "Please try again", "error");
  router.push("/dashboard");
}

if (!code) {
  showPopup("Error linking account", "No code provided", "error");
  router.push("/dashboard");
}

const provider = route.query.provider as string;
if (!provider) {
  showPopup("Error linking account", "No provider specified", "error");
  router.push("/dashboard");
}

onMounted(async () => {
  const body: any = {}
  let state = route.query.state as string;

  if (state?.startsWith('dev')) {
    state = state.replace('dev', '');
    const url = new URL(window.location.href);
    url.searchParams.set('state', state);
    const path = route.path + url.search;

    await navigateTo('http://localhost:3000' + path, {
      external: true
    });
    return;
  }

  if (state?.startsWith('youtube')) {
    body.provider = 'YOUTUBE';
    body.token = route.query.code;
  } else if (state?.startsWith('instagram')) {
    body.provider = 'INSTAGRAM';
    body.token = route.query.code;
  } else if (state?.startsWith('tiktok')) {
    body.provider = 'TIKTOK';
    body.token = route.query.code;
  }

  const headers = useRequestHeaders(['cookie'])
  const response = await useRequestFetch()('/api/users/me/linked-accounts', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: headers
  });

  if (response) {
    if (window.opener) {
      window.opener.postMessage({
        type: 'account-linked',
        provider: body.provider,
        data: response.data,
        id: response.id
      }, '*');
    }
    showPopup("Account linked successfully", "You can now close this page", "success");
    router.push("/dashboard");
  }
});
</script>

<template>
  <div class="main">
    Account linked!
  </div>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  gap: 1rem;
  flex-direction: column;

  font-family: Inter,sans-serif;
  font-size: 1.8rem;
  font-weight: 600;
  color: var(--text);
}
</style>
