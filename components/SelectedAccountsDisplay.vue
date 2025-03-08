<script setup lang="ts">
const props = defineProps<{
  accounts?: Provider[];
  label?: string;
  platformType?: boolean;
  size?: "small" | "medium" | "large";
  noLabel?: boolean;
}>();

const size = ref(props.size || "medium");
console.log(props.label);
</script>

<template>
  <div v-if="accounts?.length || 0 > 0" class="connected-accounts" :class="size">
    <span v-if="!noLabel" :class="size">{{ label ? label : "Selected Accounts" }}</span>
    <div v-if="!platformType" class="connected-accounts-list">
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
    </div>
    <div v-else class="connected-accounts-list">
      <div
        v-for="account in accounts"
        :key="account.type"
        class="connected-account-platform"
        :class="size"
      >
        <PlatformCircle
          :type="account.type"
          :picture="account.data?.picture"
          :size="size === 'small' ? 35 : size === 'medium' ? 40 : 50"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.connected-accounts {
  display: flex;
  justify-content: center;
  align-items: center;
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
    width: 100%;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-left: -3px;

    .connected-account {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      overflow: hidden;
      border: 3px solid var(--background);

      &.large {
        width: 50px;
        height: 50px;
      }

      &.small {
        width: 35px;
        height: 35px;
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

    .connected-account-platform {
      width: 40px;
      height: 40px;
      &:not(:first-child) {
        margin-left: -1rem;
      }

      &.large {
        width: 50px;
        height: 50px;
      }

      &.small {
        width: 30px;
        height: 30px;
      }
    }
  }
}
</style>
