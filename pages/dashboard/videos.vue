<script setup lang="ts">
definePageMeta({
  middleware: ['auth'],
  layout: 'dashboard'
});

const { data: videos } = await useAuthedFetch('/api/users/me/videos')

const devVideos = computed(() => {
  return Array.from({ length: 100 }, (_, i) => videos.value[0])
})
</script>

<template>
  <div class="container">
    <h1>All Videos</h1>
    <div v-if="videos.length === 0">
      <p>You have no videos yet.</p>
    </div>
    <div class="videos">
      <div v-for="video in devVideos" :key="video.id" class="video">
        <span class="title">{{ video.title }}</span>
        <div class="video-info">

        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.videos {
  background-color: #F1F1F1;
  border: 2px solid #EDEDED;
  padding: 1rem;
  border-radius: 15px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
  flex: 1 1 auto;
  margin-bottom: 1rem;
  overflow-y: auto;

  .video {
    background-color: #FFF;
    border-radius: 15px;
    height: 150px;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    .title {
      font-size: 0.9rem;
      font-weight: 500;
    }
  }
}
</style>
