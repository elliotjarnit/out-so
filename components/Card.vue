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
  background-color: #F1F1F1;
  border: 2px solid var(--main3);
  padding: 1rem;
  border-radius: 15px;
  position: relative;
  width: 100%;
  height: 100%;

  &.noOverflow {
    overflow: hidden;
  }
}
</style>
<script setup lang="ts">
</script>
