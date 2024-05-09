<script setup lang="ts">
const colorMode = useColorMode();
</script>

<template>
  <div class="page">
    <div class="header">
      <NuxtLink to="/">
        <img src="~/assets/logo/full-dark.png" />
      </NuxtLink>
    </div>
    <slot />
  </div>
</template>

<style scoped lang="scss">

</style>
