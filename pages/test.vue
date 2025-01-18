<script setup lang="ts">
import ImportModal from "~/components/dashboard/ImportModal.vue";

const open = ref(true);
</script>

<template>
  <div class="main">
    <div class="calendar">
      <ImportModal v-model="open" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.calendar {
  width: 80%;
  height: 60%;
}
</style>
