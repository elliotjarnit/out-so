<script setup lang="ts">
const props = defineProps<{
  type?: 'text' | 'rect'
  width?: string
  height?: string
  lines?: number
}>();

const widthCss = computed(() => {
  return props.width || '100%'
})

const heightCss = computed(() => {
  return props.height || '100%'
})

const skeletonCount = computed<number>(() => {
  if (props.type !== 'text' || !props.lines) return 1;
  return props.lines
})
</script>

<template>
  <div class="skeleton-cont">
    <template v-for="n in skeletonCount" :key="n">
      <div
        class="skeleton"
        :class="type ? type : 'rect'"
        :style="{
          width: n === 1 ? '100%' : `${Math.floor(Math.random() * 61 + 40)}%`,
        }"
      >
        <div class="skeleton-content"></div>
      </div>
    </template>
  </div>
</template>

<style scoped lang="scss">
.skeleton-cont {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.skeleton {
  width: v-bind(widthCss);
  height: v-bind(heightCss);
  background-color: var(--secondary);
  border-radius: 8px;
  overflow: hidden;
  position: relative;

  &.text {
    height: 1lh;
    width: 100%;
  }

  .skeleton-content {
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, var(--secondary) 25%, var(--mid) 50%, var(--secondary) 75%);
    background-size: 200% 100%;
    animation: skeleton-loading 1.5s infinite linear;
  }

  @keyframes skeleton-loading {
    0% {
      background-position: 100% 0;
    }
    100% {
      background-position: -100% 0;
    }
  }
}
</style>