<script setup lang="ts">
// import { VueDraggable } from "vue-draggable-plus";

const props = defineProps<{
  month: number;
  noNumbers?: boolean;
  backgroundColor?: string;
  dragDrop?: boolean;
}>();

const date = new Date();

function isToday(day: number) {
  if (date.getMonth() + 1 !== props.month) return false;
  return day === date.getDate();
}

const daysInMonth = computed(() => {
  return new Date(date.getFullYear(), props.month, 0).getDate();
});

const firstDay = computed(() => {
  return new Date(date.getFullYear(), props.month - 1, 1).getDay();
});

const rowsNeeded = computed(() => {
  return Math.ceil((daysInMonth.value + firstDay.value) / 7);
});

const cssBackground = computed(() => {
  return props.backgroundColor || "#F1F1F1";
});

const aspectRatio = computed(() => {
  return rowsNeeded.value === 5 ? 2.25 : 2;
});
</script>

<template>
  <div class="calender">
    <div v-for="i in firstDay" :key="i" class="calender-box empty"></div>

    <div
      v-for="day in daysInMonth"
      :key="day" class="calender-box"
      :class="{ 'first-in-row': (day + firstDay) % 7 === 1}"
    >
      <div v-if="!noNumbers" class="calender-day" :class="{today: isToday(day)}">{{ day }}</div>
    </div>

    <div v-for="i in (rowsNeeded * 7) - daysInMonth - firstDay" :key="i" class="calender-box empty"></div>
  </div>
</template>

<style scoped lang="scss">
.calender {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  grid-template-rows: repeat(v-bind(rowsNeeded), 1fr);
  box-sizing: border-box;
  position: relative;
  width: 100%;
  height: auto;
  grid-gap: 2px;
  background-color: #C0C0C0;
  aspect-ratio: v-bind(aspectRatio);
}

.calender-box {
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: v-bind(cssBackground);
  position: relative;
  box-shadow: -2px 0 0 #C0C0C0;

  &.first-in-row {
    box-shadow: none;
  }

  &.empty {
    box-shadow: 2px 0 0 v-bind(cssBackground);
  }

  .calender-day {
    position: absolute;
    right: 0;
    bottom: 0;
    padding-right: 0.2rem;
    color: #D9D9D9;
    user-select: none;

    &.today {
      color: #000;
    }
  }
}
</style>
