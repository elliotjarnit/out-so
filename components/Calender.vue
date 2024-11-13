<script setup lang="ts">
// import { VueDraggable } from "vue-draggable-plus";

const props = defineProps<{
  month: number;
  schedule?: { [key: string]: string[] };
  selectable?: boolean;
  noNumbers?: boolean;
  backgroundColor?: string;
  dragDrop?: boolean;
}>();

// Date selector
const model = defineModel<Date | null>();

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

function videosForDay(day: number) {
  if (!props.schedule) return [];
  return props.schedule[`${date.getFullYear()}-${props.month}-${('0' + day).slice(-2)}`] || [];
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
      :key="day" class="calender-box"
      :class="{
        'first-in-row': (day + firstDay) % 7 === 1,
        'selectable': selectable,
        'selected': model?.getDate() === day && selectable
      }"
      @click="model = new Date(date.getFullYear(), props.month - 1, day)"
    >
      <div v-if="schedule && videosForDay(day).length > 0" class="videos">
        <div v-for="video in videosForDay(day)" :key="video" class="video" />
        <div class="video-count">{{ videosForDay(day).length }} <IconPlay /></div>
      </div>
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
  transition: transform 0.2s;

  &.selectable {
    cursor: pointer;

    &:hover {
      box-shadow: none;
      border: 2px solid #C0C0C0;
      transform: scale(1.1);
      z-index: 100;
    }
  }

  &.selected {
    background-color: #A0A0A0;

    .videos {
      background-color: #A0A0A0;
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
    background-color: #E9E9E9;

    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    grid-template-rows: 1fr 1fr 1fr;
    gap: 0.3rem;
    padding: 0.4rem;
    overflow-y: auto;

    .video {
      width: 100%;
      height: 100%;
      background-color: #FFFFFF;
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
    color: #D9D9D9;
    user-select: none;
    z-index: 100;

    &.today {
      color: #000;
    }
  }
}
</style>
