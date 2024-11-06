<script setup lang="ts">
const month = ref(10);
</script>

<template>
  <Card class="scheduler">
    <div class="schedule-options">
      <div class="quick-options">
        <span class="title">Quick Schedule</span>
        <div class="options">
          <UIButton icon="iconoir:clock" color="light">Every Day</UIButton>
          <UIButton icon="iconoir:clock" color="light">Every 2 Days</UIButton>
          <UIButton icon="iconoir:clock" color="light">Custom</UIButton>
        </div>
      </div>
      <div class="month-options">
        <MonthSelector v-model="month" />
      </div>
    </div>
    <div class="schedule-calender">
      <Calender :month="month" />
    </div>
  </Card>
</template>

<style scoped lang="scss">
.scheduler {
  display: flex;
  width: 100%;
  height: 100%;
  justify-content: space-between;
  box-sizing: border-box;
  padding: 2rem;

  .schedule-options {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    width: 30%;
    height: 100%;
    justify-content: center;
    align-items: center;

    .quick-options {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      width: 80%;

      .title {
        text-align: center;
        font-size: 1.5rem;
        font-weight: 500;
        border-bottom: 2px solid #C0C0C0;
        padding-bottom: 0.8rem;
      }

      .options {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        width: 100%;
      }
    }
  }

  .schedule-calender {
    display: flex;
    width: 100%;
    height: 100%;
    justify-content: flex-end;
  }
}
</style>
