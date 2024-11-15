<script setup lang="ts">
const model = defineModel<boolean>({
  default: true
});

function closeIfBackground(e: MouseEvent) {
  if (e.target === e.currentTarget) {
    model.value = false;
  }
}
</script>

<template>
  <div v-if="model" class="popup-dialogue" @click="closeIfBackground">
    <Card>
      <slot />
    </Card>
  </div>
</template>

<style scoped lang="scss">
.popup-dialogue {
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  position: fixed;
  top: 0;
  left: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;

  .card {
    width: 50%;
    height: 50%;
    background-color: white;
    display: flex;
    justify-content: center;
    align-items: center;

    @media (max-width: 768px) {
      width: 90%;
      height: 90%;
    }
  }
}
</style>