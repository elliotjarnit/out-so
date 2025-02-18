<script setup lang="ts">
function redirectToStripe(type: 'creator' | 'creator_yearly') {
  const session = fetchWithAuth('/api/payments/create-session', {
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
    <button
  </div>
</template>

<style scoped lang="scss">

</style>