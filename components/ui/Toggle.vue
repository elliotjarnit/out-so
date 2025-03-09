<script setup lang="ts">
defineProps<{
  disabled?: boolean;
}>();

const model = defineModel<boolean>();
</script>

<template>
  <label class="toggle" :class="{ disabled }">
    <input type="checkbox" checked v-model="model" :disabled="disabled" />
    <span class="slider round"></span>
  </label>
</template>

<style scoped lang="scss">
.toggle {
  position: relative;
  width: 42px;
  height: 20px;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--background);
  border: 1px solid var(--opposite);
  -webkit-transition: .4s;
  transition: .4s;
  width: 42px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 2px;
  top: 1px;
  background-color: var(--opposite);
  -webkit-transition: .4s;
  transition: .4s;
}

input:checked + .slider {
  background-color: var(--opposite);
}

input:focus + .slider {
  box-shadow: 0 0 1px var(--opposite);
}

input:checked + .slider:before {
  -webkit-transform: translateX(21px);
  -ms-transform: translateX(21px);
  transform: translateX(21px);
  background-color: var(--background);
}

/* Rounded sliders */
.slider.round {
  border-radius: 34px;
}

.slider.round:before {
  border-radius: 50%;
}
</style>
