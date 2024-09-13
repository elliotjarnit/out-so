<script setup lang="ts">
const props = defineProps<{
  videos: any[];
}>();

const route = useRoute();

async function goToVideo(video: any) {
  await navigateTo(`/dashboard/videos/${video.id}`);
}
</script>

<template>
  <div class="videos">
    <div v-for="video in videos" :key="video.id" class="video" @click="goToVideo(video)" :class="{selected: video.id == route.params.id}">
      <img class="thumbnail" :src="video?.thumbnail" alt="Video Thumbnail" />
      <span class="title">{{ video?.title }}</span>
      <div class="video-info">
        <div class="platforms">
          <PlatformCircle v-for="platform in video.uploadedTo" :key="platform.id" :picture="platform.picture" :type="platform.platform" size="30" />
        </div>
      </div>
    </div>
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

  .video {
    background-color: #FFF;
    border-radius: 15px;
    height: 150px;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
    transition: box-shadow 0.2s;
    user-select: none;

    &:hover {
      cursor: pointer;
      box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);

      .thumbnail {
        filter: blur(0);
        opacity: 1;
      }
    }

    &.selected {
      border: 2px solid #939393;

      .thumbnail {
        filter: blur(0);
        opacity: 1;
      }
    }

    .thumbnail {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
      transition: filter 0.2s, opacity 0.2s;

      object-fit: cover;
      object-position: center;
      opacity: 0.5;
      filter: blur(5px);
    }

    .title {
      font-size: 0.9rem;
      font-weight: 500;
      z-index: 2;

      color: white;
      text-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
    }

    .video-info {
      display: flex;
      justify-content: end;
      align-items: center;
      z-index: 2;

      .platforms {
        display: flex;
        gap: 0.3rem;
      }
    }
  }
}
</style>
