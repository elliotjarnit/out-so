<script setup lang="ts">
const props = defineProps<{
  month: number;
}>();

const date = new Date();

const daysInMonth = computed(() => {
  return new Date(date.getFullYear(), props.month, 0).getDate();
});

const firstDay = computed(() => {
  return new Date(date.getFullYear(), props.month - 1, 1).getDay();
});

</script>

<template>
  <div class="calender">
    <div class="calender-box empty" v-for="i in firstDay" :key="i"></div>

    <div class="calender-box" :class="{ 'first-in-row': (day + firstDay) % 7 === 1
    }" v-for="day in daysInMonth" :key="day">
      <div class="calender-day">{{ day }}</div>
    </div>

    <div class="calender-box empty" v-for="i in 35 - daysInMonth - firstDay" :key="i"></div>
  </div>
</template>

<style scoped lang="scss">
.calender {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  grid-template-rows: repeat(5, 1fr);
  box-sizing: border-box;
  position: relative;
  width: auto;
  height: 100%;
  grid-gap: 2px;
  background-color: #C0C0C0;
  aspect-ratio: 2.25;
}

.calender-box {
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #F1F1F1;
  position: relative;
  box-shadow: -2px 0 0 #C0C0C0;

  &.first-in-row {
    box-shadow: none;
  }

  &.empty {
    box-shadow: 2px 0 0 #F1F1F1;
  }

  .calender-day {
    position: absolute;
    right: 0;
    bottom: 0;
    padding-right: 0.2rem;
    color: #D9D9D9;
  }
}
</style>
