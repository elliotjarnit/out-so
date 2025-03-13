<script setup lang="ts">
const model = defineModel<string>();

const atleastSevenCharacters = computed(() => (model.value || '').length >= 7)
const atleastOneUppercaseAndLowercase = computed(() => /[a-z]/.test(model.value || '') && /[A-Z]/.test(model.value || ''))
const atleastOneSpecialCharacter = computed(() => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/.test(model.value || ''))

const emits = defineEmits(['password-valid', 'password-invalid'])

watch([atleastSevenCharacters, atleastOneUppercaseAndLowercase, atleastOneSpecialCharacter], () => {
  if (atleastSevenCharacters.value && atleastOneUppercaseAndLowercase.value && atleastOneSpecialCharacter.value) {
    emits('password-valid')
  } else {
    emits('password-invalid')
  }
})
</script>

<template>
  <div class="validations">
    <div v-if="!atleastSevenCharacters" class="validation bad">
      <img src="@/assets/caution.png" alt="Caution" />
      Must be at least 7 characters long
    </div>
    <div v-else class="validation good">
      <img src="@/assets/check.png" alt="Check" />
      Must be at least 7 characters long
    </div>
    <div v-if="!atleastOneUppercaseAndLowercase" class="validation bad">
      <img src="@/assets/caution.png" alt="Caution" />
      Must contain at least one uppercase and lowercase letter (A, z)
    </div>
    <div v-else class="validation good">
      <img src="@/assets/check.png" alt="Check" />
      Must contain at least one uppercase and lowercase letter (A, z)
    </div>
    <div v-if="!atleastOneSpecialCharacter" class="validation bad">
      <img src="@/assets/caution.png" alt="Caution" />
      Must contain a special character (!, %, @, #, etc.)
    </div>
    <div v-else class="validation good">
      <img src="@/assets/check.png" alt="Check" />
      Must contain a special character (!, %, @, #, etc.)
    </div>
  </div>
</template>

<style scoped lang="scss">
.validations {
  display: flex;
  flex-direction: column;
  align-items: start;
  gap: 8px;
  width: 100%;
}

.validation {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.6rem;

  img {
    width: 16px;
    height: 16px;
  }

  &.bad {
    opacity: 0.7;

    img {
      opacity: 1 !important;
    }
  }
}
</style>