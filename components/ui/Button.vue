<script setup lang="ts">
const props = defineProps<{
  color?: 'light' | 'dark';
  icon?: string;
  trailing?: boolean;
  disabled?: boolean;
  loading?: boolean;
}>();
</script>

<template>
  <button class="button" :class="{light: color == 'light' || !color, dark: color == 'dark', disabled: disabled}">
    <Icon v-if="icon && !trailing && !loading" :name="icon" class="icon" />
    <slot v-if="!loading" />
    <LoadingSpinner v-if="loading" class="loading" />
    <Icon v-if="icon && trailing && !loading" :name="icon" class="icon" />
  </button>
</template>

<style scoped lang="scss">
.button {
  font-size: 0.9rem;
  font-weight: 500;
  padding: 0.6rem 0.6rem;
  border-radius: 0.6rem;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  text-align: center;

  &.disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &.light {
    background-color: #FFF;
    color: #000;
    border: 2px solid #EDEDED;
  }

  &.dark {
    background-color: #000;
    color: #FFF;
    border: 2px solid #000;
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
