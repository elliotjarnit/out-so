<script setup lang="ts">

</script>

<template>
  <div class="main">
    <div class="info">
      <h1>Register</h1>
      <p>Already have an account? <NuxtLink to="/login">Login</NuxtLink></p>
    </div>
    <AuthRegisterForm />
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
</style>
