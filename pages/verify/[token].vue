<script setup lang="ts">
const route = useRoute();

// const { status } = await useLazyFetch('/api/auth/verify-email/verify', {
//   method: "post",
//   body: JSON.stringify({
//     token: route.params.token
//   })
// });

onMounted(async () => {
  await fetchWithAuth('/api/auth/verify-email/verify', {
    method: 'POST',
    body: JSON.stringify({
      token: route.params.token
    })
  })
    .then(async () => {
      await navigateTo('/dashboard')
    })
    .catch(async () => {
      await navigateTo('/verify-email')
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