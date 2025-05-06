<script setup lang="ts">
definePageMeta({
  layout: "dashboard",
});

const nuxtApp = useNuxtApp();
const search = useState("search", () => "");
const providersFilter = useState("providersFilter", () => []);
const uploadModal = ref(false);
const importModal = ref(false);
const route = useRoute();
const videoToEdit = useState<any>("videoToEdit", () => ({}));
const showDeleteModal = ref(false);

const { data: videosFetch, refresh } = await useLazyFetch<any>(
  "/api/users/me/videos",
  {
    getCachedData(key) {
      return nuxtApp.payload.data[key] || nuxtApp.static.data[key];
    },
  },
);

const { data: providers } = await useLazyFetch<any>(
  "/api/users/me/linked-accounts",
  {
    getCachedData(key) {
      return nuxtApp.payload.data[key] || nuxtApp.static.data[key];
    },
  },
);

const videos = useState("videos", () => []);
const filteredVideos = useState("filteredVideos", () => []);

watch(
  [videosFetch, search, providersFilter],
  () => {
    videos.value = videosFetch.value;
    filteredVideos.value = videosFetch.value;

    if (providersFilter.value?.length && providersFilter.value?.length !== providers.value?.length) {
      filteredVideos.value = filteredVideos.value?.filter((video: any) =>
        video.remoteLocations?.some((remoteLocation: any) => providersFilter.value?.some((provider: any) => provider.id === remoteLocation.providerId)),
      );
    }

    if (search.value) {
      filteredVideos.value = filteredVideos.value?.filter((video: any) =>
        video?.title?.toLowerCase()?.includes(search.value?.toLowerCase()),
      );
    }
  },
  { immediate: true, deep: true },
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
        <div class="filters">
          <DashboardProviderSelector
            :providers="providers"
            v-model="providersFilter"
            style="height: 100%"
           />
          <UIInput v-model="search" label="Search by title" class="search" style="height: 100%" />
        </div>
      </div>
      <div class="section">
        <UIDropDown v-if="route.path.endsWith('/videos')">
          <UIButton
            style="padding: 5px"
          >
            <Icon name="iconoir:plus" size="45px" style="color: var(--mid)" />
          </UIButton>
          <template #items>
            <div class="dropdown-item" @click="importModal = true">
              <Icon name="iconoir:import" size="20px" />
              <span>Import From Account</span>
            </div>
            <div class="dropdown-item" @click="uploadModal = true">
              <Icon name="iconoir:upload" size="20px" />
              <span>Upload Directly</span>
            </div>
          </template>
        </UIDropDown>
        <template v-if="!route.path.endsWith('/videos') && videoToEdit?.id">
          <UIButton style="padding: 20px 40px; margin-right: 12px; background: #d32f2f; color: #fff; border: none;" @click="showDeleteModal = true">
            Delete
          </UIButton>
          <UIButton style="padding: 20px 40px" color="dark" @click="save">
            Save
          </UIButton>
        </template>
      </div>
    </div>
    <NuxtPage />
    <DashboardUploadModal v-model="uploadModal" />
    <DashboardImportModal v-model="importModal" />
    <DashboardDeleteConfirmationModal
      v-model="showDeleteModal"
      :videos="videoToEdit?.id ? [{ id: videoToEdit.id, thumbnail: videoToEdit.thumbnail }] : []"
    />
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

.filters {
  display: flex;
  gap: 10px;
  align-items: center;
  height: 40px;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px;
  cursor: pointer;

  &:hover {
    background-color: var(--primary);
  }

  span {
    font-size: 0.8rem;
    color: var(--mid);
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
