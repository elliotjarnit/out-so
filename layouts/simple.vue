<script setup lang="ts">
const colorMode = useColorMode()
</script>

<template>
  <div class="main">
    <div class="header">
      <div class="nav">
        <NuxtLink class="home-link" to="/">
          <img v-if="colorMode.value === 'light'" src="~/assets/logo/small-dark.png" alt="Logo" />
          <img v-else src="~/assets/logo/small-light.png" alt="Logo" />
        </NuxtLink>
      </div>
    </div>
    <div class="content">
      <slot />
    </div>
  </div>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
}

.content {
  display: flex;
  flex-direction: column;
  padding: 0 1.5rem;
  width: 100%;
  min-height: calc(100vh - 70px);
  overflow: hidden;
  position: relative;
  height: 1px; // Fix
  background-color: var(--background);
}

.header {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1.5rem;
  width: 100%;
  height: 70px;
  background-color: var(--background);

  img {
    height: 35px;
  }

  .home-link {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
}

.nav-link {
  color: var(--opposite2);
  text-align: center;
  font-family: Inter, sans-serif;
  font-size: 1rem;
  font-style: normal;
  font-weight: 400;
  line-height: normal;

  a {
    color: var(--opposite2);
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }
}
</style>
