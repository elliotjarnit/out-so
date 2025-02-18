<script setup lang="ts">
async function redirectToStripe(type: 'creator' | 'creator_yearly') {
  const session = await fetchWithAuth('/api/payments/create-session', {
    method: 'POST',
    body: JSON.stringify({
      subscription: type,
    }),
  });
  navigateTo(session.url);
}
</script>

<template>
  <div>
    <button @click="redirectToStripe('creator')">Subscribe Monthly</button>
    <button @click="redirectToStripe('creator_yearly')">Subscribe Yearly</button>
  </div>
</template>

<style scoped lang="scss">

</style>