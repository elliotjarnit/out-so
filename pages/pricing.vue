<script setup lang="ts">
async function redirectToStripe(type: 'creator' | 'creator_yearly') {
  const session = await fetchWithAuth('/api/payments/create-session', {
    method: 'POST',
    body: JSON.stringify({
      subscription: type,
    }),
  });
  navigateTo(session.url, {
    external: true,
  });
}
</script>

<template>
  <div class="main">
    <button @click="redirectToStripe('creator')">Subscribe Monthly</button>
    <button @click="redirectToStripe('creator_yearly')">Subscribe Yearly</button>
  </div>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}
</style>