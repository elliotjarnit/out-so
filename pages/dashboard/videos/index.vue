<script setup lang="ts">
const filteredVideos = useState("filteredVideos", () => ([]));
</script>

<template>
  <VideoGrid v-model="filteredVideos" video-limit />
</template>