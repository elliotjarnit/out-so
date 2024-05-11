<script setup lang="ts">
const user = useSupabaseUser();

const loading = ref(true);

console.log('user', user);
</script>

<template>
  <UProgress v-if="loading" />
</template>

<style scoped lang="scss">

</style>
