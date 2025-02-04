<script setup lang="ts">
const runtimeConfig = useRuntimeConfig();

const csrfState = Math.random().toString(36).substring(2);

const redirectURI = runtimeConfig.public.baseURL + "/link/done";

let state = `tiktok-${csrfState}`
if (import.meta.dev) state = `dev${state}`;

const url = "https://www.tiktok.com/v2/auth/authorize/" +
  "?client_key=" + runtimeConfig.public.oauthTiktokClientId +
  "&redirect_uri=" + redirectURI +
  "&scope=" + encodeURIComponent("user.info.basic,video.list,video.publish,video.upload,user.info.stats") +
  "&state=" + state +
  "&response_type=code";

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
