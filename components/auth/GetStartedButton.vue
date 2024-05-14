<script setup lang="ts">
const props = defineProps<{
  size?: string;
}>();
</script>

<template>
  <UButton color="black" :size="size ?? 'xl'">
    Get Started
  </UButton>
</template>

<style scoped lang="scss">

</style>
