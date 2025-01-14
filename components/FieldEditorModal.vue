<script setup lang="ts">
const props = defineProps<{
  value: string;
}>();

const input = ref(props.value);

watch(
  () => props.value,
  () => {
    input.value = props.value;
  },
);

const model = defineModel<boolean>({
  default: true,
});

const emit = defineEmits(["save"]);
</script>

<template>
  <UIModal v-model="model" min-height no-close>
    <div class="editor">
      <UIInput v-model="input" label="Field Name" />
      <div class="actions">
        <UIButton color="light" @click="model = false">Cancel</UIButton>
        <UIButton
          color="dark"
          @click="
            () => {
              emit('save', input);
              model = false;
            }
          "
          >Save</UIButton
        >
      </div>
    </div>
  </UIModal>
</template>

<style scoped lang="scss">
.editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;

  .actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
  }
}
</style>
