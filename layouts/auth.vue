<script setup lang="ts">
// Shared layout for auth pages which allows smooth transition between login and register fields

const email = useState('auth-email');
</script>

<template>
  <NuxtLayout name="simple">
    <div class="auth">
      <span class="title">Let's start creating.</span>
      <div class="login-options">
        <UIButton
          color="light"
          icon="logos:google-icon"
        >
          Continue with Google
        </UIButton>
        <slot />
      </div>
    </div>
  </NuxtLayout>
</template>

<style scoped lang="scss">
.auth {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  height: 100%;

  .title {
    font-size: 1.3rem;
    font-weight: 600;
  }

  .login-options {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
}
</style>
