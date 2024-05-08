<script setup lang="ts">
const runtimeConfig = useRuntimeConfig();

const url = "https://api.instagram.com/oauth/authorize" +
  "?client_id=458806869930198" +
  "&redirect_uri=" + runtimeConfig.public.baseURL + "/link/done" +
  "&scope=user_profile,user_media" +
  "&response_type=code";

// Redirect to Instagram
await navigateTo(url, {
  external: true
});

</script>

<template>
  <div class="main">
    Redirecting...
  </div>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  gap: 1rem;
  flex-direction: column;
}
</style>
