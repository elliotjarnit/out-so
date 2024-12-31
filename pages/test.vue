<script setup lang="ts">
import { DateTime } from "luxon";
const now = ref(DateTime.now());
</script>

<template>
  <div class="main">
    <div class="calender">
      <UIModal>
        <TimePicker v-model="now" />
      </UIModal>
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

.calender {
  width: 80%;
  height: 60%;
}
</style>
