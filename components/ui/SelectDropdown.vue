<script setup lang="ts">
import Tooltip from "~/components/ui/Tooltip.vue";

type OptionObject = { text: string; disabled?: boolean; disabledTooltip?: string };

const props = defineProps<{
  options: OptionObject[] | string[];
  placeholder?: string;
}>();

const model = defineModel<string | undefined>();

const open = ref(false);
</script>

<template>
  <div class="select" @blur="open = false">
    <div class="selected" :class="{ open: open }" @click="open = true">
      <div class="selected-item">
        {{ model ? model : placeholder ? placeholder : "Select" }}
      </div>
    </div>
    <div class="items" :class="{ selectHide: !open }">
      <template v-if="typeof options === 'object'">
        <template
          v-for="(option, i) of (options as OptionObject[])"
          :key="i"
        >
          <Tooltip :text="option.disabled ? option.disabledTooltip || '' : ''">
            <div
              @click="
                () => {
                  if (!option.disabled) {
                    model = option.text;
                    open = false;
                  }
                }
              "
              :class="{ disabled: option.disabled }"
            >
              {{ option.text }}
            </div>
          </Tooltip>
        </template>
      </template>
      <template v-else>
        <div
          v-for="(option, i) of (options as string[])"
          :key="i"
          @click="
            () => {
              model = option;
              open = false;
            }
          "
        >
          {{ option }}
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped lang="scss">
.select {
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

    .selected-item {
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
    border-right: 2px solid var(--secondary-border);
    border-left: 2px solid var(--secondary-border);
    border-bottom: 2px solid var(--secondary-border);
    position: absolute;
    background-color: var(--secondary);
    left: 0;
    right: 0;
    top: 42px;
    z-index: 150;
    height: 150px;

    display: flex;
    flex-direction: column;

    div {
      color: var(--text);
      padding-left: 1em;
      cursor: pointer;
      user-select: none;
      z-index: 100;
      overflow: visible;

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

.disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
