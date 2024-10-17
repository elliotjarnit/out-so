<script setup lang="ts">
const props = defineProps<{
  dragDrop: boolean | undefined;
}>();

const model = defineModel()
</script>

<template>
  <VueDraggable
    v-if="dragDrop"
    class="videos-draggable"
    id="videos-grid"
    v-model="model"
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
  <div v-else class="videos" id="videos-grid">
    <VideoCard
      v-for="video in model"
      :key="video.id"
      :id="video.id"
      :title="video.title"
      :uploadedTo="video.uploadedTo"
      :thumbnail="video.thumbnail"
    />
  </div>
</template>

<style scoped lang="scss">
.videos {
  background-color: #F1F1F1;
  border: 2px solid #EDEDED;
  padding: 1rem;
  border-radius: 15px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
  flex: 1 1 auto;
  overflow-y: auto;
  height: 100%;
  user-select: none;
}

.videos-draggable {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
  flex: 1 1 auto;
  overflow-y: auto;
  height: 100%;
  user-select: none;
}
</style>
