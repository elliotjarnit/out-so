<script setup lang="ts">
const props = defineProps<{
  icon?: string;
  label?: string;
  blank?: boolean;
  circleSize?: string;
}>();

const circleSizeCss = computed(() => {
  if (props.circleSize) {
    return props.circleSize + 'px'
  }
  return '24px'
})

const model = defineModel()

function toggle () {
  model.value = !model.value
}
</script>

<template>
  <div class="select-box" @click="toggle" :class="{selectedbox: model, notBlank: !blank}">
    <div class="info">
      <Icon :name="icon" class="icon" v-if="icon" />
      <span class="box-label" v-if="label">{{ label }}</span>
      <slot />
    </div>
    <div class="selected circle" v-if="model" />
    <div class="unselected circle" v-else />
  </div>
</template>

<style scoped lang="scss">
.select-box {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 15px;
  border: 2px solid #EDEDED;
  background: #FFF;
  position: relative;
  user-select: none;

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
      color: #000;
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
    bottom: 0;
    right: 0;
    width: v-bind(circleSizeCss);
    height: v-bind(circleSizeCss);
    border-radius: 50%;
    flex-shrink: 0;
    margin-right: calc(v-bind(circleSizeCss) / 2);
    margin-bottom: calc(v-bind(circleSizeCss) / 2);
  }

  .selected {
    background-color: #D7D7D7;
    border: 2px solid #939393;
  }

  .unselected {
    background-color: #FFFFFF;
    border: 2px solid #EDEDED;
  }
}

.selectedbox {
  border: 2px solid #939393;
}
</style>
