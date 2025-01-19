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
  daysInRow?: number;
  flexible?: boolean;
}>();

const colorMode = useColorMode();

// Date selector
const model = defineModel<DateTime | null>();

const daysInRow = props.daysInRow || 7;

const smallerRow = daysInRow - 1;

console.log(daysInRow);

const today = DateTime.now();

function isToday(day: number) {
  return today.day === day && today.month === props.month;
}

const firstDay = computed(() => {
  if (daysInRow !== 7) return 0;
  return DateTime.fromObject({
    year: today.year,
    month: props.month,
    day: 1,
  }).weekday;
});

const daysInMonth = computed(() => {
  return (
    DateTime.fromObject({
      year: today.year,
      month: props.month,
      day: 1,
    }).daysInMonth || 30
  );
});

const rowsNeeded = computed(() => {
  return Math.ceil((daysInMonth.value + firstDay.value) / daysInRow);
});

const cssBackground = computed(() => {
  return props.backgroundColor || "#f7f7f7";
});

const aspectRatio = computed(() => {
  return `${daysInRow} / ${rowsNeeded.value / 1.75}`;
});

function videosForDay(day: number) {
  if (!props.schedule) return [];
  const date = DateTime.fromObject({
    year: today.year,
    month: props.month,
    day,
  });
  return props.schedule[date.toISO() ?? ""] || [];
}

const selectedDay = computed(() => {
  if (!model.value) return 0;
  return model.value.day;
});

const daysNeededBefore = computed(() => {
  if (firstDay.value === 7) return 0;
  return firstDay.value;
});
</script>

<template>
  <div class="calendar" :class="{ strict: !flexible }">
    <div
      v-for="i in daysNeededBefore"
      :key="i"
      class="calendar-box empty"
    ></div>

    <div
      v-for="day in daysInMonth"
      :key="day"
      class="calendar-box"
      :class="{
        'first-in-row': (day + firstDay) % daysInRow === 1,
        selectable: selectable,
        selected: selectedDay === day,
      }"
      @click="
        () => {
          if (selectable) {
            model = DateTime.fromObject({
              year: today.year,
              month: props.month,
              day,
            });
          }
        }
      "
    >
      <div v-if="schedule && videosForDay(day).length > 0" class="videos">
        <div v-for="video in videosForDay(day)" :key="video" class="video" />
        <div class="video-count">
          {{ videosForDay(day).length }} <IconPlay class="light-logo" />
          <IconPlayDark class="dark-logo" />
        </div>
      </div>
      <div
        v-if="!noNumbers"
        class="calendar-day"
        :class="{ today: isToday(day) }"
      >
        {{ day }}
      </div>
    </div>

    <div
      v-for="i in rowsNeeded * daysInRow - daysInMonth - firstDay"
      :key="i"
      class="calendar-box empty"
    ></div>
  </div>
</template>

<style scoped lang="scss">
.calendar {
  display: grid;
  grid-template-columns: repeat(v-bind(daysInRow), 1fr);
  //grid-template-rows: repeat(v-bind(rowsNeeded), 1fr);
  box-sizing: border-box;
  position: relative;
  width: 100%;
  grid-gap: 2px;
  background-color: var(--mid);
  border-color: var(--mid);
  border-width: 2px;

  &.strict {
    aspect-ratio: v-bind(aspectRatio);
    height: auto;
  }

  &:not(.strict) {
    height: 72vh;
  }
}

@media screen and (max-width: 500px) {
  .calendar {
    grid-template-columns: repeat(v-bind(3), 1fr);
  }
}

.calendar-empty {
  background-color: var(--mid);
}

.calendar-box {
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--secondary);
  position: relative;
  height: 100%;
  box-shadow: -2px 0 0 var(--mid);
  transition: transform 0.2s;

  &.selectable {
    cursor: pointer;

    &:hover {
      box-shadow: none;
      //border: 2px solid var(--secondary-border);
      transform: scale(1.1);
      z-index: 100;
    }
  }

  &.selected {
    background-color: var(--mid);

    .videos {
      background-color: var(--mid);
    }

    .calendar-day {
      background-color: var(--text);
      border-radius: 50%;
      color: var(--background) !important;
    }
  }

  &.first-in-row {
    box-shadow: none;
  }

  &.empty {
    box-shadow: 2px 0 0 var(--secondary);
  }

  &:last-child {
    box-shadow: none;
  }

  .videos {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: var(--secondary);

    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    grid-template-rows: 1fr 1fr 1fr;
    gap: 0.3rem;
    padding: 0.4rem;
    overflow-y: auto;

    .video {
      width: 100%;
      height: 100%;
      background-color: var(--background);
      border-radius: 0.2rem;
    }

    .video-count {
      position: absolute;
      display: flex;
      align-items: center;
      gap: 0.1rem;
      left: 0;
      bottom: 0;
      margin-left: 0.3rem;
      color: var(--text);
      user-select: none;
      z-index: 100;
      font-weight: 600;

      svg {
        width: 0.75rem;
        height: 0.75rem;
      }
    }
  }

  .calendar-day {
    position: absolute;
    right: 0;
    bottom: 0;
    color: var(--ltext);
    margin: 0 0.1rem;
    user-select: none;
    z-index: 100;
    width: 24px;
    height: 24px;
    display: flex;
    justify-content: center;
    align-items: center;

    &.today {
      color: var(--text);
    }
  }
}

@media screen and (max-width: 500px) {
  .strict {
    .calendar-box {
      height: 49.5px;
    }
  }
}
</style>
