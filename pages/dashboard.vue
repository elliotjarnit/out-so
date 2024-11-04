<script setup lang="ts">
definePageMeta({
  middleware: ['setup-check', 'auth']
});
</script>

<template>
  <NuxtPage />
</template>
