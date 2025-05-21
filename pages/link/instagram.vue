<template>
  <div class="main">
    Redirecting...
  </div>
</template>

<script setup lang="ts">
const runtimeConfig = useRuntimeConfig();

const csrfState = Math.random().toString(36).substring(2);

const redirectURI = runtimeConfig.public.baseURL + "/link/done";

let state = `instagram-${csrfState}`
if (import.meta.dev) state = `dev${state}`;

const url = "https://api.instagram.com/oauth/authorize" +
  "?client_id=" + runtimeConfig.public.oauthInstagramClientId +
  "&enable_fb_login=0" +
  "&redirect_uri=" + redirectURI +
  "&scope=" + encodeURIComponent("instagram_business_basic,instagram_business_content_publish") +
  "&state=" + state +
  "&response_type=code";

// Redirect to Instagram OAuth page
await navigateTo(url, {
  external: true
});
</script>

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
