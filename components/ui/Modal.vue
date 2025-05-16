<script setup lang="ts">
const props = defineProps<{
  noBackgroundClose?: boolean;
  noCloseOnSides?: boolean;
  noClose?: boolean;
  noPadding?: boolean;
  minWidth?: boolean;
  minHeight?: boolean;
}>();

const model = defineModel<boolean>({
  default: true,
});

function closeIfBackground(e: MouseEvent) {
  if (e.target === e.currentTarget && !props.noBackgroundClose) {
    model.value = false;
  }
}

const emit = defineEmits(['open', 'close']);

watch(model, (newValue) => {
  if (newValue) {
    emit('open');
  } else {
    emit('close');
  }
});
</script>

<template>
  <Transition>
    <div v-if="model" class="popup-dialogue" @click="closeIfBackground">
      <Card
        v-if="$slots.left"
        class="modal smaller"
        :class="{
          'min-width': minWidth,
          'min-height': minHeight,
        }"
      >
        <button
          v-if="!noCloseOnSides"
          class="close-button"
          @click="model = false"
        >
          <Icon name="iconoir:xmark" />
        </button>
        <slot name="left" />
      </Card>
      <Card
        class="modal"
        :class="{
          'min-width': minWidth,
          'min-height': minHeight,
          'no-padding': noPadding
        }"
      >
        <button v-if="!noClose" class="close-button" @click="model = false">
          <Icon name="iconoir:xmark" />
        </button>
        <slot />
      </Card>
      <Card
        v-if="$slots.right"
        class="modal smaller"
        :class="{
          'min-width': minWidth,
          'min-height': minHeight,
          'no-padding': noPadding
        }"
      >
        <button
          v-if="!noCloseOnSides"
          class="close-button"
          @click="model = false"
        >
          <Icon name="iconoir:xmark" />
        </button>
        <slot name="right" />
      </Card>
    </div>
  </Transition>
</template>

<style scoped lang="scss">
.popup-dialogue {
  width: 100vw;
  height: 100vh;
  background-color: var(--opposite)4d;
  backdrop-filter: blur(2px) brightness(0.6);
  position: fixed;
  top: 0;
  left: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  gap: 16px;

  .modal {
    width: 70vh;
    height: 70vh;
    background-color: var(--background);
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;
    padding: 16px;

    &.no-padding {
      padding: 0 !important;
    }

    &.smaller {
      width: 35vh;
    }

    &.min-width {
      width: auto !important;
    }

    &.min-height {
      height: auto !important;
    }

    .close-button {
      position: absolute;
      top: 12px;
      right: 8px;
      background-color: transparent;
      cursor: pointer;
      color: var(--secondary);
      transition: color 0.3s ease;

      &:hover {
        color: var(--text);
      }

      .icon {
        width: 24px;
        height: 24px;
      }
    }

    @media (max-width: 768px) {
      width: 90%;
      height: 90%;
    }
  }
}

.v-enter-active,
.v-leave-active {
  transition: opacity 0.3s ease;
}

.v-enter-from,
.v-leave-to {
  opacity: 0;
}
</style>
