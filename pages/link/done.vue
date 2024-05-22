<script setup lang="ts">
onMounted(() => {
  console.log(window)
  if (window.opener) {
    window.opener.postMessage('account-linked', '*');
  }
});
</script>

<template>
  <div class="main">
    Account linked!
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

  font-family: Inter,sans-serif;
  font-size: 1.8rem;
  font-weight: 600;
  color: #000;
}
</style>
