<script setup lang="ts">
defineProps<{
  text: string;
}>();
</script>

<template>
  <div class="tooltip-box">
    <slot></slot>
    <div class="tooltip-cont">
      <div class="tooltip" v-if="text">
        {{ text }}
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.tooltip-box {
  position: relative;
  display: inline-block;
}

.tooltip-box:hover .tooltip-cont {
  visibility: visible;
  opacity: 1;
}

.tooltip-cont {
  visibility: hidden;
  opacity: 0;
  position: absolute;
  z-index: 1000;
  transition: opacity 0.3s;
  width:auto;
  margin-top: 5px;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  width: 350px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.tooltip {
  
  background-color: rgba(0, 0, 0, 0.85);
  text-align: center;
  border-radius: 6px;
  padding: 16px 12px;
  min-width: 70px;
  max-width: 350px;
  font-family: 'Inter', sans-serif;
  font-size: 0.8rem;
  color: #fff;
}
</style>