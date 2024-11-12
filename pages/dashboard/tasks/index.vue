<script setup lang="ts">
const { data: tasks } = await useAuthedFetch("/api/users/me/tasks", {
  lazy: true,
});
</script>

<template>
  <div>
    {{ tasks }}
  </div>
</template>

<style scoped lang="scss"></style>
