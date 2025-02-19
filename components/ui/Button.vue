<script setup lang="ts">
const props = defineProps<{
  color?: "light" | "dark";
  icon?: string;
  trailing?: boolean;
  disabled?: boolean;
  loading?: boolean;
  size?: "x-small" | "small" | "medium" | "large";
  pill?: boolean;
}>();

const size = props.size || "medium";
</script>

<template>
  <button
    class="button"
    :class="{
      light: color == 'light' || !color,
      dark: color == 'dark',
      disabled: disabled,
      [size]: size,
      pill: pill,
    }"
    :disabled="disabled"
  >
    <Icon v-if="icon && !trailing && !loading" :name="icon" class="icon" />
    <slot class="button-content" v-if="!loading" />
    <LoadingSpinner v-if="loading" class="loading" />
    <Icon v-if="icon && trailing && !loading" :name="icon" class="icon" />
  </button>
</template>

<style scoped lang="scss">
.button {
  font-weight: 500;
  border-radius: 0.6rem;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  text-align: center;
  transition: background-color 0.2s ease, color 0.2s ease;

  &.x-small {
    font-size: 0.6rem;
    padding: 0.2rem 0.6rem;
  }

  &.small {
    font-size: 0.8rem;
    padding: 0.4rem 0.6rem;
  }

  &.medium {
    font-size: 0.9rem;
    padding: 0.6rem 0.6rem;
  }

  &.large {
    font-size: 1rem;
    padding: 0.8rem 0.6rem;
  }

  &.disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &.light {
    background-color: var(--primary);
    color: var(--text);
    border: 2px solid var(--border);
  }

  &.dark {
    background-color: var(--opposite);
    color: var(--text2);
    border: 2px solid var(--border);
  }

  &.pill {
    border-radius: 100vh;
  }

  &.light:hover {
    background-color: var(--secondary);
  }

  &.dark:hover {
    background-color: var(--opposite2);
  }

  .icon {
    width: 1.4rem;
    height: 1.4rem;
  }
}

.loading {
  transform: scale(0.35);
}
</style>
