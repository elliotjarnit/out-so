<script setup lang="ts">
import { VueDraggable } from "vue-draggable-plus";
defineProps<{
  dragDrop?: boolean;
  selectedProp?: string;
  dontNavigate?: boolean;
}>();
const model = defineModel<any[]>()
</script>

<template>
  <Card v-if="!model || model?.length === 0" class="empty">
    <p>No videos found :(</p>
  </Card>
  <Card
    v-else-if="dragDrop"
    class="videos-draggable"
  >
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
        >
          <VideoCard
            :id="video.id"
            :title="video.title"
            :uploaded-to="video.uploadedTo"
            dont-navigate
            style="width: 100%;"
          />
        </UISelect>
      </VueDraggable>
    </ClientOnly>
  </Card>
  <Card v-else id="videos-grid" class="videos">
    <VideoCard
      v-for="video in model"
      :id="video.id"
      :key="video.id"
      :title="video.title"
      :uploaded-to="video.uploadedTo"
      :thumbnail="video.thumbnail"
    />
  </Card>
</template>

<style scoped lang="scss">
.videos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
  flex: 1 1 auto;
  overflow-y: auto;
  height: 100%;
  user-select: none;
}

.videos-draggable {
  flex: 1 1 auto;
  overflow-y: auto;
  width: 100%;
  .draggable {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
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
    color: #000;
  }
}
</style>
