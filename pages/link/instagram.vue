<script setup lang="ts">
definePageMeta({
  colorMode: 'dark'
})

const runtimeConfig = useRuntimeConfig();

let state = "";
let possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

for (let i = 0; i < 40; i++)
  state += possible.charAt(Math.floor(Math.random() * possible.length));

const url = "https://www.facebook.com/v19.0/dialog/oauth" +
  "?client_id=816658637000449" +
  "&redirect_uri=" + runtimeConfig.public.baseURL + "/link/done" +
  "&scope=" + encodeURIComponent("instagram_content_publish instagram_basic instagram_manage_comments instagram_manage_insights") +
  "&state=instagram-" + state;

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
