<script setup lang="ts">
const user = useUser();
</script>

<template>
  <Head>
    <title>Out</title>
  </Head>
  <div class="page">
    <NuxtLoadingIndicator />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<style lang="scss">
.page {
  display: flex;
  gap: 0;
  margin: 0;
  width: 100%;
}

body {
  margin: 0;
  font-family: 'Inter', sans-serif;
  background-color: #FFF;
  color: #333;
  box-sizing: border-box;
  line-height: inherit;
}

*, :after, :before {
  border-color: rgb(229 231 235 /1);
  border-style: solid;
  border-width: 0;
  box-sizing: border-box;
}
</style>
