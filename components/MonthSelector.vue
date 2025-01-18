<script setup lang="ts">
import { DateTime } from "luxon";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const emit = defineEmits(["input"]);

// 1-12 for months
const model = defineModel<number>({
  default: 1,
});

const open = ref(false);
</script>

<template>
  <div class="month-select" @blur="open = false">
    <div class="selected" :class="{ open: open }" @click="open = true">
      <div class="month">
        {{ months[(model ?? 1) - 1] + " " + DateTime.now().year }}
      </div>
      <div class="calendar">
        <Calendar :month="model" background-color="var(--secondary)" no-numbers />
      </div>
    </div>
    <div class="items" :class="{ selectHide: !open }">
      <div
        v-for="(option, i) of months"
        :key="i"
        @click="
          model = i + 1;
          open = false;
          emit('input', i);
        "
      >
        {{ option }}
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.month-select {
  position: relative;
  width: 100%;
  text-align: left;
  outline: none;
  line-height: 47px;

  .selected {
    background-color: var(--secondary);
    border-radius: 6px;
    border: 2px solid var(--secondary-border);
    color: var(--text);
    cursor: pointer;
    user-select: none;

    .month {
      font-size: 0.9rem;
      padding-left: 0.5em;
      font-weight: 500;
    }

    .calendar {
      width: 90%;
      box-sizing: border-box;
      margin: 0 auto 0.5rem auto;
    }

    &.open {
      border: 2px solid var(--secondary-border);
      border-radius: 6px 6px 0px 0px;
    }

    &:after {
      position: absolute;
      content: "";
      top: 22px;
      right: 1em;
      width: 0;
      height: 0;
      border: 5px solid transparent;
      border-color: var(--mid) transparent transparent transparent;
    }
  }

  .items {
    color: var(--text);
    border-radius: 0px 0px 6px 6px;
    overflow: hidden;
    border-right: 2px solid var(--secondary-border);
    border-left: 2px solid var(--secondary-border);
    border-bottom: 2px solid var(--secondary-border);
    position: absolute;
    background-color: var(--secondary);
    left: 0;
    right: 0;
    top: 42px;
    z-index: 150;
    overflow-y: auto;
    height: 150px;

    display: flex;
    flex-direction: column;

    div {
      color: var(--text);
      padding-left: 1em;
      cursor: pointer;
      user-select: none;
      z-index: 100;

      &:hover {
        background-color: var(--mid);
      }
    }
  }
}

@media screen and (max-width: 1200px) {
  .month-select {
    .selected {
      .calendar {
        display: none;
      }
    }
  }
}

.selectHide {
  display: none !important;
}
</style>
