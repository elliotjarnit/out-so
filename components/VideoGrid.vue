<script setup lang="ts">
import { VueDraggable } from "vue-draggable-plus";
defineProps<{
  dragDrop?: boolean;
  selectable?: boolean;
  selectedProp?: string;
  dontNavigate?: boolean;
  disabled?: boolean;
}>();
const model = defineModel<any[]>();

// Scroll selected video into view
onMounted(() => {
  const video = document.querySelector(".video.selected");
  if (video) {
    video.scrollIntoView({ behavior: "instant", block: "center" })
  }
});
</script>

<template>
  <Card v-if="!model || model?.length === 0" class="empty">
    <p>No videos found :(</p>
  </Card>
  <Card v-else-if="dragDrop && selectable" class="videos-draggable">
    <ClientOnly>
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
            :uploaded-to="video.uploadedTo"
            dont-navigate
            style="width: 100%"
          />
        </UISelect>
      </VueDraggable>
    </ClientOnly>
  </Card>
  <Card v-else-if="dragDrop" class="videos-draggable">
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
        :uploaded-to="video.uploadedTo"
        :thumbnail="video.thumbnail"
        :disabled="disabled || video.disabled"
        dont-navigate
      />
    </VueDraggable>
  </Card>
  <Card v-else-if="selectable" class="videos selectable">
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
        :uploaded-to="video.uploadedTo"
        dont-navigate
        style="width: 100%"
      />
    </UISelect>
  </Card>
  <Card v-else class="videos">
    <VideoCard
      v-for="video in model"
      :id="video.id"
      :key="video.id"
      :title="video.title"
      :uploaded-to="video.uploadedTo"
      :thumbnail="video.thumbnail"
      :disabled="disabled || video.disabled"
      :dont-navigate="dontNavigate"
    />
  </Card>
</template>

<style scoped lang="scss">
.videos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  grid-template-rows: repeat(auto-fill, 150px);
  gap: 1rem;
  flex: 1 1 auto;
  overflow-y: auto !important;
  height: 100%;
  user-select: none;

  .video {
    width: 100%;
    height: 150px;
  }
}

.videos-draggable {
  flex: 1 1 auto;
  overflow-y: auto !important;
  width: 100%;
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
  }
}
</style>
