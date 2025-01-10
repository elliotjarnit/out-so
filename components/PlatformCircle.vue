<script setup lang="ts">
const props = defineProps<{
  picture: string;
  type: ProviderType;
  size?: number | string;
}>();

const sizeCss = computed(() => {
  if (props.size) {
    return `${props.size}px`;
  }
  return "70px";
});

const getIconForPlatform = (platform: ProviderType) => {
  switch (platform) {
    case "YOUTUBE":
      return "logos:youtube-icon";
    case "TIKTOK":
      return "logos:tiktok-icon";
    case "INSTAGRAM":
      return "skill-icons:instagram";
  }
};
</script>

<template>
  <div class="account">
    <img :src="picture" alt="Profile picture" class="pfp" />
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
    width: v-bind(sizeCss);
    height: v-bind(sizeCss);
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
