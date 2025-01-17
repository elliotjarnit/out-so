<script setup lang="ts">
definePageMeta({
  middleware: ["email-verification-check", "setup-check", "auth"],
  layout: "dashboard",
});
</script>

<template>
  <NuxtPage />
</template>
