<script setup lang="ts">
const props = defineProps<{
  length: number;
  numbersOnly?: boolean;
}>();

const model = defineModel<string>();

const emit = defineEmits(["focus", "blur", "enter"]);

const characters: string[] = [];
for (let i = 0; i < props.length; i++) {
  characters.push("");
}

// Auto move to next input
function handleInput(e: Event, i: number) {
  const target = e.target as HTMLInputElement;
  const targetLength = target.value.length
  if (targetLength >= 1 && i < props.length) {
    const nextInput = document.getElementById(`char-${i + 1}`) as HTMLInputElement;
    nextInput.focus();
  }
  model.value = characters.join("");
}

function handleKeyDown(e: KeyboardEvent, i: number) {
  if (e.key === "Enter") {
    emit("enter");
  }

  // Check if numbers only
  if (props.numbersOnly && !/^\d+$/.test(e.key) && e.key !== "Backspace") {
    e.preventDefault();
    return;
  }

  // Auto move to previous input
  const target = e.target as HTMLInputElement;
  const targetLength = target.value.length
  if (e.key === "Backspace" && i > 1 && targetLength === 0) {
    const prevInput = document.getElementById(`char-${i - 1}`) as HTMLInputElement;
    prevInput.focus();
  }
  model.value = characters.join("");
}
</script>

<template>
  <div class="code-input">
    <input
      v-for="i in length"
      :key="i"
      v-model="characters[i - 1]"
      class="code-char"
      maxlength="1"
      type="text"
      :id="`char-${i}`"
      @input="handleInput($event, i)"
      @keydown="handleKeyDown($event, i)"
      @focus="emit('focus')"
      @blur="emit('blur')"
    />
  </div>
</template>

<style scoped lang="scss">
.code-input {
  display: flex;
  border: 2px solid var(--border);
  border-radius: 8px;

  .code-char {
    width: 30px;
    height: 30px;
    font-size: 1rem;
    font-weight: 600;
    text-align: center;
    border: none;
    border-right: 2px solid var(--border);
    border-radius: 0;

    &:last-child {
      border-right: none;
      border-radius: 0 15px 15px 0;
    }

    &:focus {
      outline: none;
    }

    &:first-child {
      border-radius: 15px 0 0 15px;
    }
  }
}
</style>