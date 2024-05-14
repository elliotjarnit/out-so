<script setup lang="ts">
const colorMode = useColorMode();
</script>

<template>
  <div class="page">
    <div class="header">
      <div class="nav">
        <NuxtLink to="/">
          <img src="~/assets/logo/small-dark.png" alt="Logo" v-if="colorMode.value === 'light'" />
          <img src="~/assets/logo/small-light.png" alt="Logo" v-else />
        </NuxtLink>
      </div>
    </div>
    <div class="content">
      <slot />
    </div>
  </div>
</template>

<style scoped lang="scss">
.page {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 0 auto;
  max-width: 1440px;

  .content {
    display: flex;
    flex-direction: column;
    padding: 0 1.5rem;
    width: 100%;
    min-height: calc(100vh - 100px);
    overflow: hidden;
    position: relative;
    height: 1px; // Fix
  }
}

.header {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1.5rem;
  width: 100%;
  height: 70px;

  img {
    height: 35px;
  }
}

.nav-link {
  color: #39393A;
  text-align: center;
  font-family: Inter, sans-serif;
  font-size: 1rem;
  font-style: normal;
  font-weight: 400;
  line-height: normal;

  a {
    color: #39393A;
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }
}
</style>
