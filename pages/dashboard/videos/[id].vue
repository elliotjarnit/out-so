<script setup lang="ts">
definePageMeta({
  layout: 'dashboard'
});

const nuxtApp = useNuxtApp();

const { data: videos } = await useLazyFetch<any>("/api/users/me/videos", {
  getCachedData(key) {
    return nuxtApp.payload.data[key] || nuxtApp.static.data[key]
  }
});

const search = useState("search", () => "");

const filteredVideos = computed(() => {
  if (!search.value) return videos.value;
  return videos.value?.filter((video: any) => video?.title?.toLowerCase()?.includes(search.value?.toLowerCase()));
});
</script>

<template>
  <div class="container">
    <div class="header">
      <span>All Videos</span>
      <UIInput label="Search by title" class="search" v-model="search" />
    </div>
    <div class="split">
     <VideoGrid v-model="filteredVideos" class="video-grid" />
      <div class="video-preview">
        <h1>Video Preview</h1>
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
  display: grid;
  grid-template-columns: 6fr 4fr;
  flex-grow: 1;
  gap: 1rem;
  overflow: hidden;

  .video-preview {
    background-color: #F1F1F1;
    border: 2px solid #EDEDED;
    border-radius: 15px;
  }
}
</style>
