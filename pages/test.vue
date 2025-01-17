<script setup lang="ts">
const email = ref("elliot@out.so");
</script>

<template>
  <div class="main">
    <div class="calendar"></div>
  </div>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.calendar {
  width: 80%;
  height: 60%;
}
</style>
