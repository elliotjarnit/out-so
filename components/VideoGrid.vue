<script setup lang="ts">
const props = defineProps<{
  dragDrop?: boolean;
}>();

const model = defineModel()
</script>

<template>
  <Card v-if="!model || model?.length === 0" class="empty">
    <p>No videos found :(</p>
  </Card>
  <Card
    v-else-if="dragDrop"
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
  </Card>
  <Card v-else class="videos" id="videos-grid">
    <VideoCard
      v-for="video in model"
      :key="video.id"
      :id="video.id"
      :title="video.title"
      :uploadedTo="video.uploadedTo"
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
