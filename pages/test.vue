<script setup lang="ts">
const accounts = [{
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
</script>

<template>
  <ImportContentVisual :accounts="accounts"  />
</template>

<style scoped lang="scss">

</style>
