<script setup lang="ts">
definePageMeta({
  layout: 'dashboard'
});

const nuxtApp = useNuxtApp();

const { data: videos } = await useAuthedFetch("/api/users/me/videos", {
  getCachedData(key) {
    return nuxtApp.payload.data[key] || nuxtApp.static.data[key]
  },
  lazy: true,
});

const search = ref('');

const filteredVideos = computed(() => {
  return videos.value.filter((video: any) => video.title.toLowerCase().includes(search.value.toLowerCase()));
});
</script>

<template>
  <div class="container">
    <div class="header">
      <span>All Videos</span>
      <UIInput label="Search by title" class="search" v-model="search" />
    </div>
    <div class="split">
      <VideoGrid :videos="filteredVideos" class="video-grid" />
      <div class="video-preview">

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

.header {
  font-size: 2rem;
  font-weight: 600;
  margin-bottom: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .search {
    width: 300px;
  }
}


.split {
  display: flex;
  gap: 1rem;
  height: 100%;

  .video-grid {
    flex-basis: 60%;
  }

  .video-preview {
    flex-basis: 40%;
    background-color: #F1F1F1;
    border: 2px solid #EDEDED;
    border-radius: 15px;
  }
}
</style>
