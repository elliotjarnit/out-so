<script setup lang="ts">
const route = useRoute();

const { error } = await useAuthedFetch('/api/auth/verify-email/verify', {
  method: "post",
  body: JSON.stringify({
    token: route.params.token
  })
});
</script>

<template>
  <div v-if="!error" id="page">
    Email verified!
  </div>
  <div v-else id="page">
    Invalid token.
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