<script setup lang="ts">
definePageMeta({
  layout: "simple"
});

const email = ref("");
const auth = useAuth();

async function sendResetLink() {
  const { error } = await auth.forgetPassword({
    email: email.value,
    redirectTo: "/reset-password",
  });

  if (error) {
    showPopup("Failed to send reset link");
    console.error(error);
  } else {
    showPopup("Check your email for the reset link");
  }
}
</script>

<template>
  <div class="forgot-password">
    <div class="title">Send a Password Reset Link</div>
    <div class="subtitle">Enter the email address linked to your Out account and we’ll send you an email.</div>
    <UIInput
      v-model="email"
      label="Email Address"
      type="email"
      class="input"
    />
    <UIButton
      :disabled="!email"
      @click="sendResetLink"
      color="dark"
    >
      Send Link
    </UIButton>
  </div>
</template>

<style scoped lang="scss">
.forgot-password {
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
  margin: 16px 0;
}

button {
  width: calc(100% - 32px);
  margin: 16px 0;
}
</style>