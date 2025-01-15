<script setup lang="ts">
const props = defineProps<{
  icon?: string;
  label?: string;
  blank?: boolean;
  circleSize?: string;
  circlePosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  disabled?: boolean;
}>();

const circleSizeCss = computed(() => {
  if (props.circleSize) {
    return props.circleSize + 'px'
  }
  return '24px'
})

const circlePositionCss = computed(() => {
  if (props.circlePosition) {
    return props.circlePosition
  }
  return 'bottom-right'
})

const model = defineModel<boolean>()

function toggle () {
  if (props.disabled) return
  model.value = !model.value
}
</script>

<template>
  <div class="select-box" :class="{selectedbox: model, notBlank: !blank, disabled: disabled}" @click="toggle">
    <div class="info">
      <Icon v-if="icon" :name="icon" class="icon" />
      <span v-if="label" class="box-label">{{ label }}</span>
      <slot />
    </div>
    <div v-if="model" class="selected circle" :class="{[circlePositionCss]: circlePositionCss}" />
    <div v-else class="unselected circle" :class="{[circlePositionCss]: circlePositionCss}" />
  </div>
</template>

<style scoped lang="scss">
.select-box {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 15px;
  border: 2px solid var(--secondary);
  background: var(--background);
  position: relative;
  user-select: none;

  &.disabled {
    opacity: 0.5;
  }

  &.notBlank {
    width: 13rem;
    height: 13rem;
  }

  &:hover {
    cursor: pointer;
  }

  .info {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 1rem;
    width: 100%;
    height: 100%;

    .box-label {
      color: var(--text);
      text-align: center;
      font-family: Inter,sans-serif;
      font-size: 1.1rem;
      font-style: normal;
      font-weight: 500;
      line-height: normal;
    }

    .icon {
      width: 50px;
      height: 50px;
    }
  }

  .circle {
    position: absolute;
    width: v-bind(circleSizeCss);
    height: v-bind(circleSizeCss);
    border-radius: 50%;
    flex-shrink: 0;

    &.top-left {
      top: 0;
      left: 0;
      margin-left: calc(v-bind(circleSizeCss) / 2);
      margin-top: calc(v-bind(circleSizeCss) / 2);
    }

    &.top-right {
      top: 0;
      right: 0;
      margin-right: calc(v-bind(circleSizeCss) / 2);
      margin-top: calc(v-bind(circleSizeCss) / 2);
    }

    &.bottom-left {
      bottom: 0;
      left: 0;
      margin-left: calc(v-bind(circleSizeCss) / 2);
      margin-bottom: calc(v-bind(circleSizeCss) / 2);
    }

    &.bottom-right {
      bottom: 0;
      right: 0;
      margin-right: calc(v-bind(circleSizeCss) / 2);
      margin-bottom: calc(v-bind(circleSizeCss) / 2);
    }
  }

  .selected {
    background-color: var(--secondary);
    border: 2px solid var(--secondary-border);
  }

  .unselected {
    background-color: var(--background);
    border: 2px solid var(--secondary);
  }
}

.selectedbox {
  border: 2px solid var(--secondary-border);
}
</style>
