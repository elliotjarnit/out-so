<script setup lang="ts">
definePageMeta({
  middleware: ["setup-check", "auth"],
  layout: "dashboard",
});
</script>

<template>
  <NuxtPage />
</template>
