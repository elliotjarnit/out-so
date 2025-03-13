<script setup lang="ts">
definePageMeta({
  layout: "simple"
});

const password = ref<string>("");
const passwordConfirm = ref<string>("");
const auth = useAuth();

const token = useRoute().query.token as string;

if (!token) {
  navigateTo("/login");
}

async function resetPassword() {
  const { error } = await auth.resetPassword({
    newPassword: password.value,
    token,
  })

  if (error) {
    showPopup("Failed to reset password")
    console.error(error)
  } else {
    showPopup("Password reset successfully")

    setTimeout(() => {
      navigateTo("/login")
    }, 3000)
  }
}

const passwordValid = ref(false)
const passwordsMatch = computed(() => password.value === passwordConfirm.value)
</script>

<template>
  <div class="reset-password">
    <div class="title">Reset Password</div>
    <div class="subtitle">Please enter a new password for your Out account.</div>
    <UIInput
      v-model="password"
      type="password"
      label="New Password"
      class="input"
    />
    <PasswordValidation
      v-model="password"
      style="width: calc(100% - 32px)"
      @password-valid="passwordValid = true"
      @password-invalid="passwordValid = false"
    />
    <UIInput
      v-model="passwordConfirm"
      type="password"
      label="Confirm New Password"
      class="input"
    />
    <UITooltip
      :text="!passwordsMatch ? 'Passwords do not match' : passwordValid ? '' : 'Password is invalid'"
      class="button-tooltip"
    >
      <UIButton
        :disabled="!passwordsMatch || !passwordValid"
        @click="resetPassword"
        class="button"
        color="dark"
      >
        Reset Password
      </UIButton>
    </UITooltip>
  </div>
</template>

<style scoped lang="scss">
.reset-password {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  max-width: 350px;
  margin: 0 auto;
  text-align: center;
  gap: 8px;
}

.title {
  font-size: 1.3rem;
  font-weight: 600;
  color: var(--text);
}

.subtitle {
  font-size: 0.55rem;
  font-weight: 500;
  color: var(--text);
}

.input {
  width: 100%;
  margin: 8px 0;
}

.button-tooltip {
  width: calc(100% - 32px);
}

.button {
  width: 100%;
}
</style>