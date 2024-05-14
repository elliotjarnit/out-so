<script setup lang="ts">
definePageMeta({
  colorMode: 'light',
})

const router = useRouter()
</script>

<template>
  <div class="main">
    <div class="info">
      <h1>Login</h1>
      <p>Don't have an account? <NuxtLink to="/register">Register</NuxtLink></p>
    </div>
    <AuthLoginForm @logged-in="router.push('/')" />
  </div>
</template>

<style lang="scss" scoped>
.main {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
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
