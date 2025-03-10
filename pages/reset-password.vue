<script setup lang="ts">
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
</script>

<template>
  <div class="main">
    <UIInput
      v-model="password"
      type="password"
      label="Password"
      placeholder="Enter your new password"
      class="input"
    />
    <UIInput
      v-model="passwordConfirm"
      type="password"
      label="Confirm Password"
      placeholder="Confirm your new password"
      class="input"
    />
    <UITooltip
      :text="(password !== passwordConfirm || !password) ? 'Passwords do not match' : ''"
    >
      <UIButton
        :disabled="!password || !passwordConfirm || password !== passwordConfirm"
        @click="resetPassword"
      >
        Reset Password
      </UIButton>
    </UITooltip>
  </div>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  gap: 1rem;

  .input {
    width: 300px;
  }
}
</style>