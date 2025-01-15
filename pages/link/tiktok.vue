<script setup lang="ts">
definePageMeta({
  colorMode: 'dark'
})

const runtimeConfig = useRuntimeConfig();

const csrfState = Math.random().toString(36).substring(2);

const url = "https://www.tiktok.com/v2/auth/authorize/" +
  "?client_key=" + runtimeConfig.public.oauthTiktokClientId +
  "&redirect_uri=" + runtimeConfig.public.baseURL + "/link/done" +
  "&scope=" + encodeURIComponent("user.info.basic,video.list,video.publish,video.upload") +
  "&state=tiktok-" + csrfState +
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
