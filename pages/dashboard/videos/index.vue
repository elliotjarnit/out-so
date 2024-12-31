<script setup lang="ts">
definePageMeta({
  layout: "dashboard",
});

const nuxtApp = useNuxtApp();

const { data: videos } = await useLazyFetch<any>("/api/users/me/videos", {
  getCachedData(key) {
    return nuxtApp.payload.data[key] || nuxtApp.static.data[key];
  },
});

const search = useState("search", () => "");

const filteredVideos = computed(() => {
  if (!search.value) return videos.value;
  return videos.value?.filter((video: any) =>
    video?.title?.toLowerCase()?.includes(search.value?.toLowerCase()),
  );
});

const uploadModal = ref(false);
</script>

<template>
  <div class="container">
    <div class="header">
      <div class="section vertical">
        <span>All Videos</span>
        <UIInput v-model="search" label="Search by title" class="search" />
      </div>
      <div class="section">
        <UIButton icon="iconoir:plus" @click="uploadModal = true">
          Upload
        </UIButton>
      </div>
    </div>
    <VideoGrid v-model="filteredVideos" />
    <DashboardUploadModal v-model="uploadModal" />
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

  .section {
    display: flex;
    gap: 6px;
    height: 100%;
    align-items: center;

    &.vertical {
      flex-direction: column;
      align-items: start;
    }

    .search {
      width: 250px;
      height: 40px;
    }

    button {
      height: 70%;
    }
  }
}
</style>
