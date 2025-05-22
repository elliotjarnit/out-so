<script setup lang="ts">
const route = useRoute();

const status = ref("Processing...");

onMounted(async () => {
  const code = route.query.code as string;
  const error = route.query.error as string;

  if (error) {
    status.value = "Error linking account";
    return;
  }

  if (!code) {
    status.value = "Error linking account";
    return;
  }

  let state = route.query.state as string;
  
  const body: any = {}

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
    status.value = "Account linked successfully!";
  } else {
    status.value = "Error linking account";
  }
});
</script>

<template>
  <div class="main">
    {{ status }}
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
