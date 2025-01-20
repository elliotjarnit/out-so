<script setup lang="ts">
const props = defineProps<{
  allowOverflow?: boolean;
}>();
</script>

<template>
  <div class="card" :class="{noOverflow: !allowOverflow}">
    <slot />
  </div>
</template>

<style scoped lang="scss">
.card {
  background-color: var(--primary);
  border: 2px solid var(--border);
  padding: 1rem;
  border-radius: 15px;
  position: relative;
  width: 100%;
  height:fit-content;

  &.noOverflow {
    overflow: hidden;
  }
}
</style>
<script setup lang="ts">
</script>
