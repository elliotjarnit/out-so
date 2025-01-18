<script setup lang="ts">
import { DateTime } from "luxon";

defineProps<{
  schedule: { [key: string]: string[] };
}>();

const today = DateTime.now();
const month = ref(today.month);

const model = defineModel<DateTime | null>();

const emit = defineEmits([
  "click-every-day",
  "click-every-other-day",
  "click-custom",
]);

// Watch for month changes and set model to null
watch(
  () => month.value,
  () => {
    model.value = null;
  },
);
</script>

<template>
  <Card allow-overflow>
    <div class="scheduler">
      <div class="schedule-options">
        <div class="quick-options">
          <span class="title">Quick Schedule</span>
          <div class="options">
            <UIButton
              icon="iconoir:clock"
              color="light"
              size="small"
              @click="emit('click-every-day')"
            >
              Every Day
            </UIButton>
            <UIButton
              icon="iconoir:clock"
              color="light"
              size="small"
              @click="emit('click-every-other-day')"
            >
              Every 2 Days
            </UIButton>
            <UIButton
              icon="iconoir:clock"
              color="light"
              size="small"
              disabled
              @click="emit('click-custom')"
            >
              Custom
            </UIButton>
          </div>
        </div>
        <div class="month-options">
          <MonthSelector v-model="month" />
        </div>
      </div>
      <div class="schedule-calendar">
        <Calendar
          v-model="model"
          :month="month"
          :schedule="schedule"
          selectable
        />
      </div>
    </div>
  </Card>
</template>

<style scoped lang="scss">
.scheduler {
  display: grid;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  grid-template-columns: 2fr 7fr;
  gap: 2rem;

  .schedule-options {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    height: 100%;
    justify-content: center;
    align-items: center;
    padding: 1rem;

    .quick-options {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      width: 100%;

      .title {
        text-align: center;
        font-size: 1rem;
        font-weight: 500;
        border-bottom: 2px solid var(--secondary-border);
        padding-bottom: 0.5rem;
      }

      .options {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        width: 100%;
      }
    }

    .month-options {
      width: 100%;
    }
  }

  .schedule-calendar {
    height: 100%;
    padding: 1rem;
    box-sizing: border-box;
    display: flex;
    justify-content: center;
    align-items: center;
  }
}

@media screen and (max-width: 1200px) {
  .scheduler {
    display: flex;
    flex-direction: column;

    .schedule-options {
      padding: 0.5rem;
    }

    .schedule-calendar {
      padding: 0.5rem;
    }
  }
}
</style>
