<script setup lang="ts">
const props = defineProps<{
  allowOverflow?: boolean;
}>();
</script>

<template>
  <div class="card" :class="{noOverflow: !allowOverflow}">
    <div class="card-content">
      <slot />
    </div>
    <div class="overlay">
      <slot name="overlay" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.card {
  background-color: var(--primary);
  border: 2px solid var(--border);
  border-radius: 15px;
  width: 100%;
  height: 100%;
  position: relative;
  padding: 16px;

  &.noOverflow {
    overflow: hidden;
  }

  .card-content {
    width: 100%;
    height: 100%;
    overflow-y: auto;
  }

  .overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border-radius: 15px;
    display: flex;
    justify-content: center;
    align-items: center;
    pointer-events: none;
  }
}
</style>
<script setup lang="ts">
</script>
