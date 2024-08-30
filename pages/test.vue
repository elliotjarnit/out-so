<script setup lang="ts">
const accountOptions = [{
  type: 'youtube',
  data: {
    name: "Swiftzerr",
    picture: "https://yt3.ggpht.com/vtV8e_FdkF2XSy_woaM_tP70X4rvXiZmH1vu6Xdovh6r4qWHY4bDpgRQvEvWAA29jQfhdm4lQA=s88-c-k-c0x00ffffff-no-rj",
    videoCount: 3
  }
}, {
  type: 'tiktok',
  data: {
    name: "Test",
    picture: "https://yt3.ggpht.com/vtV8e_FdkF2XSy_woaM_tP70X4rvXiZmH1vu6Xdovh6r4qWHY4bDpgRQvEvWAA29jQfhdm4lQA=s88-c-k-c0x00ffffff-no-rj",
    videoCount: 10
  }
}, {
  type: 'instagram',
  data: {
    name: "Test",
    picture: "https://yt3.ggpht.com/vtV8e_FdkF2XSy_woaM_tP70X4rvXiZmH1vu6Xdovh6r4qWHY4bDpgRQvEvWAA29jQfhdm4lQA=s88-c-k-c0x00ffffff-no-rj",
    videoCount: 232
  }
}]

const accounts = ref(accountOptions);

// Every 3 seconds, make the accounts array, a random assortment of 1-6 accounts from the accountOptions array
onMounted(() => {
  setInterval(() => {
    accounts.value = accountOptions.sort(() => Math.random() - 0.5).slice(0, Math.floor(Math.random() * 6) + 1);
  }, 3000);
})
</script>

<template>
  <div class="main">
    <ImportContentVisual :accounts="accounts"  />
  </div>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}
</style>
