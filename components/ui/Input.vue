<script setup lang="ts">
defineProps<{
  label: string;
  color?: 'light' | 'dark';
  type?: string;
  error?: string;
}>();

const model = defineModel<string>()

const emits = defineEmits(['focus', 'blur', 'enter'])
</script>

<template>
  <div class="input-cont">
    <input
      v-model="model"
      class="input"
      :class="{light: color == 'light' || !color, dark: color == 'dark'}"
      :placeholder="label"
      :type="type || 'text'"
      :label="label"
      @focus="emits('focus')"
      @blur="emits('blur')"
      @keydown.enter="emits('enter')"
    />
    <p v-if="error" class="error">
      {{ error }}
    </p>
  </div>
</template>

<style scoped lang="scss">
.input-cont {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100%;
}

.input {
  height: 50px;
  width: 100%;
  max-width: 100%;
  border-radius: 15px;
  padding: 0 1rem;
  font-weight: 500;
  font-size: 0.9rem;
  overflow: hidden;
  resize: none;

  &.light {
    background-color: var(--background);
    color: var(--text);
    border: 2px solid var(--border);
  }

  &.dark {
    background-color: var(--opposite);
    color: var(--text2);
    border: 2px solid var(--border);
  }

  &:focus {
    outline: none;
  }

  &::placeholder {
    color: var(--mid);
  }
}

.error {
  color: #FF0000;
  font-size: 0.75rem;
  font-weight: 600;
  width: 100%;
  text-align: left;
  display: block;
  margin-left: 6px;
  margin-top: 4px;
}
</style>
