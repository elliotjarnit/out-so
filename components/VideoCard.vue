<script setup lang="ts">
const props = defineProps<{
  id: string | number;
  title?: string;
  uploadedTo: {
    id: string | number;
    platform: string;
    picture: string;
  }[];
  thumbnail?: string;
  noBlur?: boolean;
  dontNavigate?: boolean;
  disabled?: boolean;
}>();

async function goToVideo() {
  if (props.dontNavigate) return;
  await navigateTo(`/dashboard/videos/${props.id}`);
}

const route = useRoute();

const thumbnailUrl = computed(() => {
  return `url(${props.thumbnail})`;
});
</script>

<template>
  <div class="video" :id="'video-' + id" :class="{selected: id == route.params.id, disabled: disabled}" @click="goToVideo()">
    <div class="thumbnail" :class="{ 'no-thumbnail': !thumbnail || thumbnailUrl === 'url(undefined)' }">
      <div class="blur" v-if="!noBlur"></div>
      <span 
        class="title"
        :class="{ 'no-invert': !thumbnail }"
      >{{ title ? title : '' }}</span>
      <div class="video-info">
        <div class="platforms">
          <PlatformCircle v-for="platform in uploadedTo" :key="platform.id" :picture="platform.picture" :type="(platform.platform as ProviderType)" size="30" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.video {
  border-radius: 16px;
  height: 150px;
  width: 100%;
  position: relative;
  overflow: hidden;
  transition: box-shadow 0.2s;
  user-select: none;
  background-color: var(--background);
  z-index: 0;

  .thumbnail {
    position:absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;

    background-image: v-bind(thumbnailUrl);
    background-position: center;
    background-size: cover;
    background-repeat: no-repeat;

    padding: 1rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    z-index: 0;

    &.no-thumbnail {
      background-color: var(--background);
      background-image: none;
    }

    .blur {
      position: absolute;
      border-radius: 16px;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      backdrop-filter: blur(3px);
      z-index: 0;
      transition: backdrop-filter 0.2s;
      pointer-events: none;
    }

    .title {
      font-size: 0.9rem;
      font-weight: 500;
      z-index: 2;
      margin-right: 1.2rem;

      color: var(--background);
      mix-blend-mode: exclusion;

      &.no-invert {
        mix-blend-mode: normal;
        color: var(--text);
      }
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


  &.disabled {
    opacity: 0.5;
    pointer-events: none;
  }

  &:hover {
    cursor: pointer;
    box-shadow: 0 0 10px var(--opposite);

    .blur {
      backdrop-filter: blur(0) !important;
    }
  }

  &.selected {
    border: 2px solid var(--opposite);

    .blur {
      backdrop-filter: blur(0) !important;
    }
  }
}
</style>
