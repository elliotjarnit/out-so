<script setup lang="ts">
// import { VueDraggable } from "vue-draggable-plus";
import { DateTime } from "luxon";

const props = defineProps<{
  month: number;
  schedule?: { [key: string]: string[] };
  selectable?: boolean;
  noNumbers?: boolean;
  backgroundColor?: string;
  dragDrop?: boolean;
}>();

// Date selector
const model = defineModel<DateTime | null>();

const today = DateTime.now();

function isToday(day: number) {
  return today.day === day && today.month === props.month;
}

const firstDay = computed(() => {
  return DateTime.fromObject({
    year: today.year,
    month: props.month,
    day: 1,
  }).weekday;
});

const daysInMonth = computed(() => {
  return DateTime.fromObject({
    year: today.year,
    month: props.month,
    day: 1,
  }).daysInMonth;
});

const rowsNeeded = computed(() => {
  return Math.ceil((daysInMonth?.value + firstDay.value) / 7);
});

const cssBackground = computed(() => {
  return props.backgroundColor || "#F1F1F1";
});

const aspectRatio = computed(() => {
  return rowsNeeded.value === 5 ? 2.25 : 2;
});

function videosForDay(day: number) {
  if (!props.schedule) return [];
  const date = DateTime.fromObject({
    year: today.year,
    month: props.month,
    day,
  });
  return props.schedule[date] || [];
}

// Watch for month changes and set model to null
watch(
  () => props.month,
  () => {
    model.value = null;
  },
);
</script>

<template>
  <div class="calender">
    <div v-for="i in firstDay" :key="i" class="calender-box empty"></div>

    <div
      v-for="day in daysInMonth"
      :key="day"
      class="calender-box"
      :class="{
        'first-in-row': (day + firstDay) % 7 === 1,
        selectable: selectable,
        selected: model?.day === day && selectable,
      }"
      @click="
        model = DateTime.fromObject({
          year: today.year,
          month: props.month,
          day,
        })
      "
    >
      <div v-if="schedule && videosForDay(day).length > 0" class="videos">
        <div v-for="video in videosForDay(day)" :key="video" class="video" />
        <div class="video-count">
          {{ videosForDay(day).length }} <IconPlay />
        </div>
      </div>
      <div
        v-if="!noNumbers"
        class="calender-day"
        :class="{ today: isToday(day) }"
      >
        {{ day }}
      </div>
    </div>

    <div
      v-for="i in rowsNeeded * 7 - daysInMonth - firstDay"
      :key="i"
      class="calender-box empty"
    ></div>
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
  background-color: #c0c0c0;
  aspect-ratio: v-bind(aspectRatio);
}

.calender-box {
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: v-bind(cssBackground);
  position: relative;
  box-shadow: -2px 0 0 #c0c0c0;
  transition: transform 0.2s;

  &.selectable {
    cursor: pointer;

    &:hover {
      box-shadow: none;
      border: 2px solid #c0c0c0;
      transform: scale(1.1);
      z-index: 100;
    }
  }

  &.selected {
    background-color: #a0a0a0;

    .videos {
      background-color: #a0a0a0;
    }
  }

  &.first-in-row {
    box-shadow: none;
  }

  &.empty {
    box-shadow: 2px 0 0 v-bind(cssBackground);
  }

  .videos {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: #e9e9e9;

    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    grid-template-rows: 1fr 1fr 1fr;
    gap: 0.3rem;
    padding: 0.4rem;
    overflow-y: auto;

    .video {
      width: 100%;
      height: 100%;
      background-color: #ffffff;
      border-radius: 0.2rem;
    }

    .video-count {
      position: absolute;
      left: 0;
      bottom: 0;
      margin-left: 0.3rem;
      color: #000000;
      user-select: none;
      z-index: 100;
      font-weight: 600;

      svg {
        width: 0.75rem;
        height: 0.75rem;
      }
    }
  }

  .calender-day {
    position: absolute;
    right: 0;
    bottom: 0;
    padding-right: 0.3rem;
    color: #d9d9d9;
    user-select: none;
    z-index: 100;

    &.today {
      color: #000;
    }
  }
}
</style>
