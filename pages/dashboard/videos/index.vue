<script setup lang="ts">
const filteredVideos = useState("filteredVideos", () => ([]));
</script>

<template>
  <VideoGrid v-model="filteredVideos" />
</template>

<style scoped lang="scss">

</style>