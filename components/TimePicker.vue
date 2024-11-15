<script setup lang="ts">
import { DateTime } from "luxon";

const model = defineModel<DateTime>({
  default: DateTime.now(),
})

const selectedField = ref<"hour" | "minute" | null>(null);
</script>

<template>
  <div class="time-picker-dialogue">
    <span class="title">Select Time</span>
    <div class="time-picker">
      <div class="hour-picker" :class="{selected: selectedField === 'hour'}">
        <div class="arrow up" @click="selectedField = 'hour'" />
        <input v-model="model.hour" type="number" />
        <div class="arrow down" @click="selectedField = 'hour'" />
      </div>
      <span class="separator">:</span>
      <div class="minute-picker" :class="{selected: selectedField === 'minute'}">
        <div class="arrow up" @click="selectedField = 'minute'" />
        <input v-model="model.minute" type="number" />
        <div class="arrow down" @click="selectedField = 'minute'" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.time-picker-dialogue {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.arrow {
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  cursor: pointer;

  &.up {
    border-bottom: 5px solid black;
  }

  &.down {
    border-top: 5px solid black;
  }
}
</style>