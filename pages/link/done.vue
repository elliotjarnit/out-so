<script setup lang="ts">
const route = useRoute();

definePageMeta({
  colorMode: 'dark'
})

onMounted(async () => {
  const body: any = {}

  if (route.query.state?.startsWith('youtube')) {
    body.provider = 'YOUTUBE';
    body.token = route.query.code;
  } else if (route.query.state?.startsWith('instagram')) {
    body.provider = 'INSTAGRAM';
  } else if (route.query.state?.startsWith('tiktok')) {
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
