<script setup lang="ts">
definePageMeta({
  layout: 'dashboard'
});

const nuxtApp = useNuxtApp();

const page = ref(2);

// const { data: videos } = await useAuthedFetch("/api/users/me/videos", {
//   getCachedData(key) {
//     return nuxtApp.payload.data[key] || nuxtApp.static.data[key]
//   },
//   lazy: true
// });
//
// const { data: accounts } = await useAuthedFetch('/api/users/me/linked-accounts?videoCount=true', {
//   transform: (data) => {
//     if (data.length > 0) {
//       return data;
//     }
//     return [];
//   },
//   lazy: true,
// });

const search = ref('');

const videosToReupload = ref<any[]>([]);

function remove(event: any) {
  const index = videosToReupload.value.findIndex((video) => video.id === event.clonedData.id);
  videosToReupload.value.splice(index, 1);
}

function removeIfExists(event: any) {
  let list = [...videosToReupload.value];
  let index = list.findIndex((video) => video.id === event.clonedData.id);
  list.splice(index, 1);
  index = list.findIndex((video) => video.id === event.clonedData.id);
  if (index !== -1) {
    videosToReupload.value.splice(index, 1);
  }
}

const selectedAccounts = computed(() => {
  if (!accounts.value) {
    return [];
  }
  return accounts.value?.filter((account: any) => account.selected);
});
</script>

<template>
  <div class="container">
    <div class="header">
      <span>{{page === 1 ? 'Reupload' : 'Schedule'}}</span>
      <UIInput label="Search by title" class="search" v-model="search" v-if="page === 1" />
    </div>
    <div class="page-1" v-if="page === 1">
      <VideoGrid class="video-grid" v-model="videos" drag-drop />
      <div class="reupload">
        <Card class="drag-drop">
          <VueDraggable
            v-model="videosToReupload"
            group="videos"
            class="videos-draggable"
            :sort="false"
            :animation="150"
            @end="remove"
            @add="removeIfExists"
          >
            <VideoCard
              v-for="video in videosToReupload"
              :key="video.id"
              :id="video.id"
              :uploadedTo="video.uploadedTo"
              :thumbnail="video.thumbnail"
              no-blur
            />
          </VueDraggable>
          <div class="dashed" v-if="videosToReupload.length < 1">
            <span>Drag and Drop Videos</span>
          </div>
        </Card>
        <div class="arrow">
          <IconArrowRight />
        </div>
        <div class="upload-to">
          <Card class="providers">
            <UISelect class="provider" v-for="account in accounts" :blank="true" v-model="account.selected" circle-size="16">
              <div class="import-select">
                <PlatformCircle :type="account.type" :picture="account.data.picture" size="33" />
                <div class="connect-info">
                  <span>{{ account.data.name }}</span>
                </div>
              </div>
            </UISelect>
          </Card>
          <div class="actions">
            <SelectedAccountsDisplay v-if="selectedAccounts.length > 0" :accounts="selectedAccounts" />
            <div v-else style="height: 65px;"></div>
            <UIButton color="dark">Next</UIButton>
          </div>
        </div>
      </div>
    </div>
    <div class="page-2" v-else-if="page === 2">
      <ScheduleCalender />
      <VideoGrid class="video-grid" v-model="videos" />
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
  position: relative;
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

.videos-draggable {
  padding: 1rem;
}

.page-1 {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
  overflow: hidden;

  .video-grid {
    flex-basis: 65%;
  }

  .reupload {
    flex-basis: 35%;
    display: flex;
    width: 100%;

    .drag-drop {
      flex-basis: 45%;
      position: relative;
      padding: 2rem;

      .videos-draggable {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
        gap: 1rem;
        flex: 1 1 auto;
        overflow-y: auto;
        height: 100%;
        user-select: none;

        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 100;
      }

      .dashed {
        width: 100%;
        height: 100%;

        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;

        --b: 2px;
        --s: 17px;
        --c1: #C0C0C0;
        --c2: transparent;

        &:before {
          content:"";
          position: absolute;
          inset: 0;
          padding: var(--b);
          background:
            repeating-conic-gradient(var(--c1) 0 25%,var(--c2) 0 50%)
            0 0/var(--s) var(--s) round;
          mask:
            linear-gradient(#000 0 0) content-box,
            linear-gradient(#000 0 0);
          mask-composite: exclude;

          border-radius: 15px;
        }

        span {
          font-size: 1.2rem;
          font-weight: 400;
          color: #C0C0C0;
        }
      }
    }

    .arrow {
      flex-basis: 10%;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 1.5rem 1.5rem;
      border-radius: 10px;
    }

    .upload-to {
      flex-basis: 45%;

      display: flex;
      flex-direction: column;
      gap: 1rem;

      .providers {
        width: 100%;
        height: 100%;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
        grid-template-rows: repeat(auto-fill, 75px);
        gap: 0.5rem;
        overflow-y: auto;

        .provider {
          height: 75px;
        }
      }

      .actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
      }
    }
  }
}

.page-2 {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
  position: relative;
}

.import-select {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  flex-direction: row;
  width: 100%;
  gap: 0.8rem;
  position: relative;
  padding: 1.2rem;

  .connect-info {
    display: flex;
    flex-direction: column;

    span {
      color: #000;
      font-family: Inter,sans-serif;
      font-size: 0.6rem;
      font-weight: 500;
    }
  }
}
</style>
