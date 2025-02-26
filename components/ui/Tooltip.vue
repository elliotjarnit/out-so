<script setup lang="ts">
defineProps<{
  text: string;
}>();
</script>

<template>
  <div class="tooltip-cont">
    <slot></slot>
    <div class="tooltip" v-if="text">
      {{ text }}
    </div>
  </div>
</template>

<style scoped lang="scss">
.tooltip-cont {
  position: relative;
  display: inline-block;
}

.tooltip-cont:hover .tooltip {
  visibility: visible;
  opacity: 1;
}

.tooltip {
  visibility: hidden;
  background-color: rgba(0, 0, 0, 0.85);
  text-align: center;
  border-radius: 6px;
  padding: 16px 12px;
  position: absolute;
  z-index: 1000;
  opacity: 0;
  transition: opacity 0.3s;
  min-width: 70px;
  margin-top: 5px;

  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.8rem;
  color: #fff;

  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  white-space: nowrap;
}
</style>