<script setup lang="ts">
import type { DateTime } from "luxon";

const props = defineProps<{
  size: number;
}>();

const model = defineModel<DateTime | null>();

const sizeCss = computed(() => {
  return props.size ? `${props.size}px` : "50px";
});

const hour = computed(() => {
  if (!model.value) return 0;
  return model.value.hour % 12 || 12;
});
</script>

<template>
  <div class="time-display-clock">
    <span class="minute">
      {{ model?.minute.toString().padStart(2, "0") }}
    </span>
    <div class="ticks">
      <template v-for="i in 12" :key="i">
        <div v-if="i !== hour" :id="'tick-' + i" class="tick" :style="{ '--index': i }" />
        <div v-else :id="'tick-' + i" class="tick hour-cont" :style="{ '--index': i }">
          <span class="hour">{{ i }}</span>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped lang="scss">
.time-display-clock {
  height: v-bind(sizeCss);
  width: v-bind(sizeCss);
  border-radius: 50%;
  border: 1px solid var(--opposite);
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;

  .minute {
    font-size: 2rem;
  }

  .ticks {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
    width: 100%;
    position: absolute;

    .tick {
      height: 10px;
      width: 2px;
      background-color: var(--opposite);
      position: absolute;
      transform: rotate(calc(var(--index) * 30deg - 180deg)) translateY(calc(v-bind(sizeCss) / 2 - 13px));

      &.hour-cont {
        height: 18px;
        width: 18px;
        border-radius: 50%;
        background-color: var(--opposite);

        transform:
          rotate(calc(var(--index) * 30deg - 180deg))
          translateY(calc(v-bind(sizeCss) / 2 - 13px))
          rotate(calc(-1 * var(--index) * 30deg + 180deg));

        .hour {
          font-size: 0.7rem;
          font-weight: 600;
          color: white;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          margin-left: -0.5px;
        }
      }
    }
  }
}
</style>