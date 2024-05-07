<script setup lang="ts">
const user = useSupabaseUser()

watch(user, () => {
  if (user.value) {
    console.log(user.value)
  }
}, { immediate: true })
</script>

<template>
  <div class="main">
    <h1>Welcome!</h1>
    <p>Your email has been confirmed, you can now login</p>
    <UButton to="/login">Login</UButton>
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

  h1 {
    font-size: 2rem;
    color: #f9fafb;
  }

  p {
    font-size: 1rem;
    color: #f9fafb;
  }
}
</style>
