<script setup lang="ts">
const props = defineProps<{
  picture?: string;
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
  return "logos:youtube-icon";
};
</script>

<template>
  <div class="account">
    <img v-if="picture" :src="picture" alt="Profile picture" class="pfp" />
    <template v-else>
      <img class="light-logo" src="~/assets/logo/small-dark.png" alt="Out.so logo" />
      <img class="dark-logo" src="~/assets/logo/small-light.png" alt="Out.so logo" />
    </template>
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
