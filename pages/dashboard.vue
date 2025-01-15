<script setup lang="ts">
definePageMeta({
  colorMode: 'dark',
  middleware: ["email-verification-check", "setup-check", "auth"],
  layout: "dashboard",
});
</script>

<template>
  <NuxtPage />
</template>
