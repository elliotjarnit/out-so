<script setup lang="ts">
const runtimeConfig = useRuntimeConfig();

let state = "";
let possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

for (let i = 0; i < 40; i++)
  state += possible.charAt(Math.floor(Math.random() * possible.length));

const url = "https://www.facebook.com/v19.0/dialog/oauth" +
  "?client_id=419277424232160" +
  "&redirect_uri=" + runtimeConfig.public.baseURL + "/link/done" +
  "&state=" + state +
  "&scope=instagram_basic,instagram_branded_content_ads_brand,instagram_branded_content_brand,instagram_branded_content_creator,instagram_content_publish,instagram_graph_user_media,instagram_graph_user_profile,instagram_manage_comments,instagram_manage_insights,instagram_manage_messages,instagram_shopping_tag_products"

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
