<script setup lang="ts">
const props = defineProps<{
  accounts?: Provider[];
  label?: string;
  platformType?: boolean;
  size?: "small" | "medium" | "large";
  noLabel?: boolean;
}>();

const size = ref(props.size || "medium");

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
  <div v-if="accounts?.length || 0 > 0" class="connected-accounts" :class="size">
    <span v-if="!noLabel" :class="size">{{ label ? label : "Selected Accounts" }}</span>
    <div class="connected-accounts-list">
      <div
        v-for="account in accounts"
        :key="account.type"
        class="connected-account"
        :class="size"
      >
        <img v-if="account.data?.picture" :src="account.data?.picture" :alt="account.data.name" />
        <template v-else>
          <img class="light-logo" src="~/assets/logo/small-dark.png" alt="Out.so logo" />
          <img class="dark-logo" src="~/assets/logo/small-light.png" alt="Out.so logo" />
        </template>
      </div>
      <Icon :name="getIconForPlatform(accounts[accounts.length - 1].type)" v-if="platformType && accounts" class="platform-icon" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.connected-accounts {
  display: flex;
  justify-content: center;
  align-items: start;
  flex-direction: column;
  gap: 8px;

  &.small {
    gap: 4px;
  }

  &.medium {
    gap: 8px;
  }

  &.large {
    gap: 12px;
  }

  span {
    color: var(--text);
    font-size: 0.9rem;
    font-weight: 500;

    &.small {
      font-size: 0.8rem;
    }

    &.medium {
      font-size: 0.9rem;
    }

    &.large {
      font-size: 1rem;
    }
  }

  .connected-accounts-list {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    position: relative;

    .platform-icon {
      position: absolute;
      bottom: 0;
      right: 0;
      width: 22px;
      height: 22px;
      display: block;

      &.large {
        width: 25px;
        height: 25px;
      }
      &.small {
        width: 20px;
        height: 20px;
      }
    }

    .connected-account {
      width: 40px !important;
      height: 40px !important;
      border-radius: 50%;
      overflow: hidden;
      border: 3px solid var(--background);

      &.large {
        width: 50px !important;
        height: 50px !important;
      }

      &.small {
        width: 35px !important;
        height: 35px !important;
      }

      &:not(:first-child) {
        margin-left: -1rem;
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }
  }
}
</style>
