<script setup lang="ts">
const runtimeConfig = useRuntimeConfig();

const csrfState = Math.random().toString(36).substring(2);

let redirectURI = runtimeConfig.public.baseURL + "/link/done";
if (import.meta.dev) redirectURI = runtimeConfig.public.baseURL + "/link/done/dev";

const url = "https://accounts.google.com/o/oauth2/v2/auth" +
  "?client_id=" + runtimeConfig.public.oauthYoutubeClientId +
  "&redirect_uri=" + redirectURI +
  "&scope=" + encodeURIComponent("https://www.googleapis.com/auth/youtube") +
  "&state=youtube-" + csrfState +
  "&response_type=code" +
  "&access_type=offline" +
  "&prompt=consent";

// Redirect to the Google OAuth page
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
