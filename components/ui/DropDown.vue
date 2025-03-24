<script setup lang="ts">
defineProps<{
  noCloseOnClick?: boolean;
  noBorder?: boolean;
  position?: "left" | "right";
}>();

const open = defineModel<boolean>({ default: false });
</script>

<template>
  <div class="dropdown">
    <div class="dropdown-btn" @click="open = !open">
      <slot></slot>
    </div>
    <Transition>
      <div 
        v-if="open" 
        class="dropdown-content" 
        :class="{ 
          'no-border': noBorder,
          'left': position === 'left'
        }"
        @click="!noCloseOnClick && (open = false)"
      >
        <slot name="items"></slot>
      </div>
    </Transition>
  </div>
</template>

<style scoped lang="scss">
.dropdown {
  position: relative;
  position: relative;
  display: inline-block;
}

.dropdown-btn {
  height: 100%;
}

.dropdown-content {
  position: absolute;
  right: 0;
  margin-top: 4px;
  border-radius: 12px;
  background-color: var(--background);
  border: 2px solid var(--border);
  min-width: 200px;
  box-shadow: 0px 8px 16px 0px rgba(0,0,0,0.2);
  z-index: 1000;
  overflow: hidden;

  display: flex;
  flex-direction: column;

  &.no-border {
    border: none;
  }

  &.left {
    right: auto;
    left: 0;
  }
}

@media screen and (max-width: 440px) {
  .dropdown-content {
    left: 0;
  }
}

.v-enter-active,
.v-leave-active {
  transition: opacity 0.2s ease;
}

.v-enter-from,
.v-leave-to {
  opacity: 0;
}
</style>