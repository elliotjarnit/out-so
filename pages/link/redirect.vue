<script setup lang="ts">
definePageMeta({
  colorMode: 'dark'
})

const route = useRoute();

console.log(route.query);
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
}
</style>
