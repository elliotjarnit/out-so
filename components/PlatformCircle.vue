<script setup lang="ts">
const props = defineProps<{
  picture: string;
  type: 'tiktok' | 'youtube' | 'instagram';
}>();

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
  width: 70px;
  height: 70px;
  position: relative;

  .pfp {
    border-radius: 50%;
    width: 70px;
    height: 70px;
  }

  .platform-icon {
    position: absolute;
    bottom: 0;
    right: 0;
    width: 23px;
    height: 23px;
    display: block;
  }
}
</style>
