<script setup lang="ts">
const route = useRoute();
const router = useRouter();

definePageMeta({
  colorMode: 'dark'
})

onMounted(async () => {
  if (!route.params.token) {
    await router.push({
      query: {
        redirect: 'failure'
      }
    });
    window.location.reload()
  }

  if (route.query.redirect) {
    await router.push(route.query.redirect === 'success' ? '/dashboard' : '/verify-email');
  }

  await fetchWithAuth('/api/auth/verify-email/verify', {
    method: 'POST',
    body: JSON.stringify({
      token: route.params.token
    })
  })
    .then(async () => {
      await router.push({
        query: {
          redirect: 'success'
        }
      });
      window.location.reload()
    })
    .catch(async () => {
      await router.push({
        query: {
          redirect: 'failure'
        }
      });
      window.location.reload()
    });
});
</script>

<template>
  <div id="page">
    Verifying email...
  </div>
</template>

<style scoped lang="scss">
#page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}
</style>