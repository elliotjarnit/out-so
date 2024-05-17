<script setup lang="ts">
const props = defineProps<{
  color?: 'light' | 'dark';
  label: string;
}>();

const model = defineModel()
</script>

<template>
  <input class="input" v-model="model" :class="{light: color == 'light' || !color, dark: color == 'dark'}" :placeholder="label" />
</template>

<style scoped lang="scss">
.input {
  height: 50px;
  width: 100%;
  max-width: 100%;
  border-radius: 0.6rem;
  padding: 0 1rem;
  font-weight: 500;
  font-size: 0.9rem;
  overflow: hidden;
  resize: none;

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

  &:focus {
    outline: none;
  }

  &::placeholder {
    color: #C6C6C6;
  }
}
</style>
