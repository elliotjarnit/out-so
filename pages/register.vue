<script setup lang="ts">
definePageMeta({
  layout: 'simple',
  colorMode: 'light',
})

const verifyEmail = ref(false);
</script>

<template>
  <div class="main">
    <div class="register" v-if="!verifyEmail">
      <div class="info">
        <h1>Register</h1>
        <p>Already have an account? <NuxtLink to="/login">Login</NuxtLink></p>
      </div>
      <AuthRegisterForm @email-not-verified="verifyEmail = true" />
    </div>
    <div class="verify-email" v-else>
      <h1>Verify your email</h1>
      <p>We have sent you an email with a link to verify your email address. Please check your inbox and click the link to verify your email address.</p>
    </div>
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

  .register {
    .info {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      justify-content: center;
      align-items: center;

      h1 {
        font-size: 2rem;
      }

      p {
        font-size: 1rem;
      }

      a {
        color: #3182ce;
      }

      a:hover {
        text-decoration: underline;
      }
    }
  }
}
</style>
