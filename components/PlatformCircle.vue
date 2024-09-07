<script setup lang="ts">
const props = defineProps<{
  picture: string;
  type: 'tiktok' | 'youtube' | 'instagram';
  size?: number | string;
}>();

const sizeCss = computed(() => {
  if (props.size) {
    return `${props.size}px`;
  }
  return '70px';
});

const getIconForPlatform = (platform: 'tiktok' | 'youtube' | 'instagram') => {
  switch (platform) {
    case 'youtube':
      return 'logos:youtube-icon';
    case 'tiktok':
      return 'logos:tiktok-icon';
    case 'instagram':
      return 'skill-icons:instagram';
  }
}
</script>

<template>
  <div class="account">
    <img :src="picture" alt="Profile picture" class="pfp">
    <Icon :name="getIconForPlatform(type)" class="platform-icon" />
  </div>
</template>

<style scoped lang="scss">
.account {
  width: v-bind(sizeCss);
  height: v-bind(sizeCss);
  position: relative;

  .pfp {
    border-radius: 50%;
    width: 100%;
    height: 100%;
  }

  .platform-icon {
    position: absolute;
    bottom: 0;
    right: 0;
    width: calc(v-bind(sizeCss) / 2.5);
    height: calc(v-bind(sizeCss) / 2.5);
    display: block;
  }
}
</style>
