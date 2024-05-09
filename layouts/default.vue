<script setup lang="ts">
const colorMode = useColorMode();
</script>

<template>
  <div class="page">
    <div class="header">
      <div class="nav">
        <NuxtLink to="/">
          <img src="~/assets/logo/full-dark.png" alt="Logo" v-if="colorMode.value === 'light'" />
          <img src="~/assets/logo/full-light.png" alt="Logo" v-else />
        </NuxtLink>
      </div>
      <div class="color-mode">
        <!--    TODO: Add color mode toggle    -->
      </div>
    </div>
    <slot />
  </div>
</template>

<style scoped lang="scss">
.page {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  width: 100%;
  height: 100px;

  img {
    width: 100px;
  }
}
</style>
