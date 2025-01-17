<script setup lang="ts">
definePageMeta({
  colorMode: 'dark',
  layout: "dashboard",
});

const nuxtApp = useNuxtApp();
const search = useState("search", () => "");
const uploadModal = ref(false);
const route = useRoute();
const videoToEdit = useState<any>("videoToEdit", () => ({}));

const { data: videosFetch, refresh } = await useLazyFetch<any>(
  "/api/users/me/videos",
  {
    getCachedData(key) {
      return nuxtApp.payload.data[key] || nuxtApp.static.data[key];
    },
  },
);

const videos = useState("videos", () => []);
const filteredVideos = useState("filteredVideos", () => []);

watch(
  [videosFetch, search],
  () => {
    videos.value = videosFetch.value;
    if (!search.value) {
      filteredVideos.value = videosFetch.value;
    } else {
      filteredVideos.value = videosFetch.value?.filter((video: any) =>
        video?.title?.toLowerCase()?.includes(search.value?.toLowerCase()),
      );
    }
  },
  { immediate: true },
);

async function save() {
  await $fetch(`/api/users/me/videos/${videoToEdit.value.id}`, {
    method: "PATCH",
    body: {
      title: videoToEdit.value.title,
      description: videoToEdit.value.description,
      tags: videoToEdit.value.tags,
    },
  });

  showPopup("Video details saved successfully");
  await refresh();
}
</script>

<template>
  <div class="container">
    <div class="header">
      <div class="section vertical">
        <span>All Videos</span>
        <UIInput v-model="search" label="Search by title" class="search" />
      </div>
      <div class="section">
        <UIButton
          v-if="route.path.endsWith('/videos')"
          style="padding: 5px"
          @click="uploadModal = true"
        >
          <Icon name="iconoir:plus" size="45px" style="color: var(--mid)" />
        </UIButton>
        <UIButton v-else style="padding: 20px 40px" color="dark" @click="save">
          Save
        </UIButton>
      </div>
    </div>
    <NuxtPage />
    <DashboardUploadModal v-model="uploadModal" />
  </div>
</template>

<style scoped lang="scss">
.container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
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
    align-items: end;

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

@media screen and (max-width: 440px) {
  .header {
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 0.5rem;

    .section {
      width: 100%;
      button {
        height: 100%;
        width: 100%;
      }
    }
  }
}
</style>
