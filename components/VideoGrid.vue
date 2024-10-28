<script setup lang="ts">
const props = defineProps<{
  dragDrop?: boolean;
}>();

const model = defineModel()
</script>

<template>
  <UiCard
    v-if="dragDrop"
    class="videos-draggable"
  >
    <VueDraggable
      id="videos-grid"
      v-model="model"
      class="draggable"
      :group="{ name: 'videos', pull: 'clone', put: false }"
      :sort="false"
      :animation="150"
    >
      <VideoCard
        v-for="video in model"
        :key="video.id"
        :id="video.id"
        :title="video.title"
        :uploadedTo="video.uploadedTo"
        :thumbnail="video.thumbnail"
      />
    </VueDraggable>
  </UiCard>
  <UiCard v-else class="videos" id="videos-grid">
    <VideoCard
      v-for="video in model"
      :key="video.id"
      :id="video.id"
      :title="video.title"
      :uploadedTo="video.uploadedTo"
      :thumbnail="video.thumbnail"
    />
  </UiCard>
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
</style>
