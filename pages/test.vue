<script setup lang="ts">
const email = ref("elliot@out.so");

definePageMeta({
  colorMode: 'dark'
})
</script>

<template>
  <div class="main">
    <div class="calender"></div>
  </div>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.calender {
  width: 80%;
  height: 60%;
}
</style>
