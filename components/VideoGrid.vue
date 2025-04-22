<script setup lang="ts">
import { VueDraggable } from "vue-draggable-plus";
defineProps<{
  dragDrop?: boolean;
  selectable?: boolean;
  selectedProp?: string;
  dontNavigate?: boolean;
  disabled?: boolean;
  videoLimit?: boolean;
}>();
const model = defineModel<any[]>();

// Scroll selected video into view
onMounted(() => {
  const video = document.querySelector(".video.selected");
  if (video) {
    video.scrollIntoView({ behavior: "instant", block: "center" })
  }
});

const nuxtApp = useNuxtApp();

const { data: limits } = await useLazyFetch<any>(
  "/api/users/me/limits",
  {
    getCachedData(key) {
      return nuxtApp.payload.data[key] || nuxtApp.static.data[key];
    },
  },
);

const maxVideos = computed(() => {
  if (limits.value?.maxVideoCount) {
    return limits.value.maxVideoCount;
  }
  return 50;
});

const videoCount = computed(() => {
  if (maxVideos.value && limits.value?.videosLeft !== undefined) {
    return maxVideos.value - limits.value.videosLeft;
  }
  return 0;
});

const fillPercentage = computed(() => {
  if (maxVideos.value && videoCount.value) {
    return `${(videoCount.value / maxVideos.value) * 100}%`;
  }
  return "0%";
});
</script>

<template>
  <Card v-if="!model || model?.length === 0" class="empty">
    <p>No videos found :(</p>
  </Card>
  <Card v-else-if="dragDrop && selectable">
    <div class="videos-draggable">
      <VueDraggable
        id="videos-grid"
        v-model="model"
        class="draggable"
        :group="{ name: 'videos', pull: 'clone', put: false }"
        :sort="false"
        :animation="150"
      >
        <UISelect
          v-for="video in model"
          :key="video.id"
          v-model="video[selectedProp || 'selected']"
          blank
          circle-position="top-right"
          :disabled="disabled || video.disabled"
        >
          <VideoCard
            :id="video.id"
            :title="video.title"
            :remote-locations="video.remoteLocations"
            dont-navigate
            style="width: 100%"
          />
        </UISelect>
      </VueDraggable>
    </div>
    <template #overlay>
      <div v-if="videoLimit" class="video-count">
        <div class="fill" :style="{ width: fillPercentage }"></div>
        <div class="video-count-content">
          <span class="video-count-text">
            {{ videoCount }}/{{ maxVideos }} Videos
          </span>
        </div>
      </div>
    </template>
  </Card>
  <Card v-else-if="dragDrop">
    <div class="videos-draggable">
      <VueDraggable
        id="videos-grid"
        v-model="model"
        class="videos"
        :group="{ name: 'videos', pull: 'clone', put: false }"
        :sort="false"
        :animation="150"
      >
        <VideoCard
          v-for="video in model"
          :id="video.id"
          :key="video.id"
          :title="video.title"
          :remote-locations="video.remoteLocations"
          :thumbnail="video.thumbnail"
          :disabled="disabled || video.disabled"
          dont-navigate
        />
      </VueDraggable>
    </div>
    <template #overlay>
      <div v-if="videoLimit" class="video-count">
        <div class="fill" :style="{ width: fillPercentage }"></div>
        <div class="video-count-content">
          <span class="video-count-text">
            {{ videoCount }}/{{ maxVideos }} Videos
          </span>
        </div>
      </div>
    </template>
  </Card>
  <Card v-else-if="selectable">
    <div class="videos selectable">
      <UISelect
        v-for="video in model"
        :key="video.id"
        v-model="video[selectedProp || 'selected']"
        blank
        circle-position="top-right"
        :disabled="disabled || video.disabled"
        class="video"
      >
        <VideoCard
          :id="video.id"
          :title="video.title"
          :remote-locations="video.remoteLocations"
          dont-navigate
          style="width: 100%"
        />
      </UISelect>
    </div>
    <template #overlay>
      <div v-if="videoLimit" class="video-count">
        <div class="fill" :style="{ width: fillPercentage }"></div>
        <div class="video-count-content">
          <span class="video-count-text">
            {{ videoCount }}/{{ maxVideos }} Videos
          </span>
        </div>
      </div>
    </template>
  </Card>
  <Card v-else>
    <div class="videos">
      <VideoCard
        v-for="video in model"
        :id="video.id"
        :key="video.id"
        :title="video.title"
        :remote-locations="video.remoteLocations"
        :thumbnail="video.thumbnail"
        :disabled="disabled || video.disabled"
        :dont-navigate="dontNavigate"
      />
    </div>
    <template #overlay>
      <div v-if="videoLimit" class="video-count">
        <div class="fill" :style="{ width: fillPercentage }"></div>
        <div class="video-count-content">
          <span class="video-count-text">
            {{ videoCount }}/{{ maxVideos }} Videos
          </span>
        </div>
      </div>
    </template>
  </Card>
</template>

<style scoped lang="scss">
.videos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  grid-template-rows: repeat(auto-fill, 150px);
  gap: 1rem;
  flex: 1 1 auto;
  height: 100%;
  user-select: none;
  position: relative;
  padding: 16px;

  .video {
    width: 100%;
    height: 150px;
  }
}

.videos-draggable {
  flex: 1 1 auto;
  overflow-y: auto !important;
  width: 100%;
  position: relative;
  padding: 16px;
  .draggable {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    grid-template-rows: repeat(auto-fill, 150px);
    gap: 1rem;
    user-select: none;
  }
}

.empty {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  flex-grow: 1;
  p {
    font-size: 1.5rem;
    color: var(--text);
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    font-weight: 500;
    text-align: center;
    width: 100%;
  }
}

.video-count {
  position: absolute;
  bottom: 8px;
  left: 8px;
  padding: 4px 8px;
  border: 2px solid var(--opposite);
  background-color: var(--opposite2);
  border-radius: 6px;

  .video-count-content {
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2;
    position: relative;
    .video-count-text {
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--text2);
    }
  }

  .fill {
    height: 100%;
    background-color: var(--opposite);
    transition: width 0.3s ease;
    position: absolute;
    top: 0;
    left: 0;
    border-radius: 6px;
    z-index: 1;
  }
}
</style>
