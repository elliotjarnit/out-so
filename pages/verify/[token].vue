<script setup lang="ts">
const route = useRoute();

const { error, pending } = await useAuthedFetch('/api/auth/verify-email/verify', {
  method: "post",
  body: JSON.stringify({
    token: route.params.token
  }),
  lazy: true
});

const router = useRouter();

watch(() => pending, (pending) => {
  if (!pending) {
    setTimeout(async () => {
      await router.push({ path: '/dashboard' })
      router.go(0)
    }, 2000);
  }
});
</script>

<template>
  <div v-if="pending" id="page">
    Verifying email...
  </div>
  <div v-else-if="error" id="page">
    Invalid token.
  </div>
  <div v-else id="page">
    Email verified!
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