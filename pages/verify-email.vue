<script setup lang="ts">
async function resendEmail() {
  await fetchWithAuth("/api/auth/verify-email/resend", {
    method: "post",
  });
}

definePageMeta({
  colorMode: 'dark'
})
</script>

<template>
  <div id="page">
    Check your inbox for a verification email.
    <UIButton
      color="dark"
      @click="resendEmail"
    >
      Resend Email
    </UIButton>
  </div>
</template>

<style scoped lang="scss">
#page {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100vh;
  gap: 1rem;
}
</style>