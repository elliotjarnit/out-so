<script setup lang="ts">
import { DateTime } from "luxon";

const props = defineProps<{
  oldestDate?: DateTime | null;
}>();

const model = defineModel<DateTime>({
  default: DateTime.now(),
});

const startingDate = model.value.toISODate();

// Always keep the date the same
watch(
  () => model.value.toISODate(),
  () => {
    if (model.value.toISODate() !== startingDate) {
      const startingDateTime = DateTime.fromISO(startingDate ?? '');
      model.value = model.value.set({
        year: startingDateTime.year,
        month: startingDateTime.month,
        day: startingDateTime.day,
      });
    }
  },
);

const emit = defineEmits(["close"]);

const selectedField = ref<"hour" | "minute" | null>(null);

const amPm = computed({
  get: () => {
    return model.value.toFormat("a");
  },
  set: (value: string) => {
    if (value === "AM") {
      model.value = model.value.set({ hour: model.value.hour - 12 });
    } else {
      model.value = model.value.set({ hour: model.value.hour + 12 });
    }
  },
});

const hour = computed({
  get: () => {
    return model.value.toFormat('hh');
  },
  set: (value: number) => {
    if (value < 1 || value > 12) {
      return;
    }
    const amPm = model.value.toFormat("a");
    const newDate = model.value.set(
      {
        hour: value + (amPm === "PM" ? 12 : 0),
      }
    );

    if (props.oldestDate && newDate < props.oldestDate) {
      return;
    }

    model.value = newDate;
  },
});

const minute = computed({
  get: () => {
    return model.value.toFormat('mm');
  },
  set: (value: number) => {
    if (value < 0 || value > 59) {
      return;
    }
    const newDate = model.value.set({ minute: value });

    if (props.oldestDate && newDate < props.oldestDate) {
      return;
    }

    model.value = newDate;
  },
});

const increaseHour = () => {
  const newDate = model.value.plus({ hours: 1 });
  if (props.oldestDate && newDate < props.oldestDate) {
    return;
  }
  model.value = newDate;
};

const decreaseHour = () => {
  const newDate = model.value.minus({ hours: 1 });
  if (props.oldestDate && newDate < props.oldestDate) {
    return;
  }
  model.value = newDate;
};

const increaseMinute = () => {
  const newDate = model.value.plus({ minutes: 5 });
  if (props.oldestDate && newDate < props.oldestDate) {
    return;
  }
  model.value = newDate;
};

const decreaseMinute = () => {
  const newDate = model.value.minus({ minutes: 5 });
  if (props.oldestDate && newDate < props.oldestDate) {
    return;
  }
  model.value = newDate;
};
</script>

<template>
  <div class="time-picker-dialogue">
    <span class="title">Select Time</span>
    <div class="time-picker">
      <div class="hour picker" :class="{ selected: selectedField === 'hour' }">
        <div class="arrow up" @click="increaseHour" />
        <input v-model="hour" type="number" />
        <div class="arrow down" @click="decreaseHour" />
      </div>
      <span class="separator">:</span>
      <div
        class="minute picker"
        :class="{ selected: selectedField === 'minute' }"
      >
        <div class="arrow up" @click="increaseMinute" />
        <input v-model="minute" type="number" />
        <div class="arrow down" @click="decreaseMinute" />
      </div>
      <div class="ampm picker">
        <button :class="{ selected: amPm === 'AM' }" @click="amPm = 'AM'">AM</button>
        <button :class="{ selected: amPm === 'PM' }" @click="amPm = 'PM'">PM</button>
      </div>
    </div>
    <UIButton color="dark" @click="emit('close')">Close</UIButton>
  </div>
</template>

<style scoped lang="scss">
.time-picker-dialogue {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-evenly;
  padding: 2rem;
  height: 100%;

  .title {
    font-size: 1.5rem;
    font-weight: 600;
  }

  .time-picker {
    display: flex;
    align-items: center;
    gap: 1rem;
    height: 8rem;

    .separator {
      font-size: 2rem;
    }

    .picker {
      display: flex;
      flex-direction: column;
      align-items: center;
      height: 100%;

      input {
        width: 5rem;
        height: 100%;
        text-align: center;
        font-size: 2rem;
        appearance: textfield;
        -webkit-appearance: textfield;
        -moz-appearance: textfield;
        outline: none;

        &::-webkit-outer-spin-button,
        &::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
      }
    }
  }
}

.ampm {
  display: flex;
  flex-direction: column;
  height: 100%;

  button {
    width: 5rem;
    height: 50%;
    font-size: 1.5rem;
    cursor: pointer;

    background-color: transparent;
    border: 1px solid transparent;
    outline: none;

    &.selected {
      background-color: var(--background);
      border: 1px solid var(--opposite);
    }
  }
}

.arrow {
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  cursor: pointer;

  &.up {
    border-bottom: 5px solid var(--opposite);
  }

  &.down {
    border-top: 5px solid var(--opposite);
  }
}
</style>