<script setup lang="ts">
const route = useRoute();
await navigateTo('http://localhost:3000' + route.fullPath);
</script>

<template>
  <div class="main">
    Redirecting...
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

  font-family: Inter,sans-serif;
  font-size: 1.8rem;
  font-weight: 600;
  color: var(--text);
}
</style>
