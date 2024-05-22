<script setup lang="ts">
onMounted(() => {
  console.log(window)
  if (window.opener) {
    window.opener.postMessage('account-linked', '*');
    window.close();
  }
});
</script>

<template>
  <div class="main">
    Account linked!
  </div>
</template>

<style scoped lang="scss">

</style>
