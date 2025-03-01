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
</script>

<template>
  <div class="video" :class="{selected: id === route.params.id, disabled: disabled}" @click="goToVideo()">
    <img v-if="thumbnail" class="thumbnail" :class="{blur: !noBlur}" src="https://cdn.discordapp.com/attachments/1283580633276219524/1345328296820477972/Image4.png?ex=67c4261c&is=67c2d49c&hm=0f897c90da4e03d0c917f7166ee3ed79edaf73325263f9ee9afa2bd3d7765eb0&" alt="Video Thumbnail" />
    <span class="title" :class="{dark: !thumbnail}">{{ title ? title : '' }}</span>
    <div class="video-info">
      <div class="platforms">
        <PlatformCircle v-for="platform in uploadedTo" :key="platform.id" :picture="platform.picture" :type="platform.platform" size="30" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.video {
  background-color: var(--background);
  border-radius: 15px;
  height: 150px;
  width: 100%;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
  transition: box-shadow 0.2s;
  user-select: none;

  &.disabled {
    opacity: 0.5;
    pointer-events: none;
  }

  &:hover {
    cursor: pointer;
    box-shadow: 0 0 10px var(--opposite)1a;

    .thumbnail {
      filter: blur(0) !important;
      opacity: 1 !important;
    }
  }

  &.selected {
    border: 2px solid var(--secondary-border);

    .thumbnail {
      filter: blur(0) !important;
      opacity: 1 !important;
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

    &.blur {
      filter: blur(5px);
      opacity: 0.5;
    }
  }

  .title {
    font-size: 0.9rem;
    font-weight: 500;
    z-index: 2;

    margin-right: 1.2rem;

    color: white;
    text-shadow: 0 0 5px var(--opposite)80;

    &.dark {
      color: var(--text);
      text-shadow: none;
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
</style>
