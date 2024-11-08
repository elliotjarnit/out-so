<script setup lang="ts">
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
  "December"
];

// 1-12 for months
const model = defineModel<number>();

const open = ref(false);

onMounted(() => {
  console.log(model.value);
  if (!model.value) {
    model.value = 1;
  }
});
</script>

<template>
  <div class="month-select" @blur="open = false">
    <div class="selected" :class="{ open: open }" @click="open = true">
      <div class="month">
        {{ months[(model ?? 1) - 1] + ' ' + new Date().getFullYear() }}
      </div>
      <div class="calender">
        <Calender :month="model" background-color="#D9D9D9" no-numbers />
      </div>
    </div>
    <div class="items" :class="{ selectHide: !open }">
      <div
        v-for="(option, i) of months"
        :key="i"
        @click="
          model = i + 1;
          open = false;
          $emit('input', i);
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
    background-color: #D9D9D9;
    border-radius: 6px;
    border: 2px solid #C0C0C0;
    color: #000;
    cursor: pointer;
    user-select: none;

    .month {
      font-size: 0.9rem;
      padding-left: 0.5em;
      font-weight: 500;
    }

    .calender {
      width: 90%;
      box-sizing: border-box;
      margin: 0 auto 0.5rem auto;
    }

    &.open {
      border: 2px solid #C0C0C0;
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
      border-color: #616161 transparent transparent transparent;
    }
  }

  .items {
    color: #000;
    border-radius: 0px 0px 6px 6px;
    overflow: hidden;
    border-right: 2px solid #C0C0C0;
    border-left: 2px solid #C0C0C0;
    border-bottom: 2px solid #C0C0C0;
    position: absolute;
    background-color: #D9D9D9;
    left: 0;
    right: 0;
    top: 42px;
    z-index: 100;
    overflow-y: auto;
    height: 150px;

    display: flex;
    flex-direction: column;

    div {
      color: #000;
      padding-left: 1em;
      cursor: pointer;
      user-select: none;
      z-index: 100;

      &:hover {
        background-color: #C0C0C0;
      }
    }
  }
}

.selectHide {
  display: none !important;
}
</style>
