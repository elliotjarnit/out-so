<script setup lang="ts">
// Shared layout for auth pages which allows smooth transition between login and register fields

const email = useState('auth-email');
const router = useRouter();
const route = useRoute();

function continueAction() {
  if (route.path === '/get-started') {
    router.push({
      path: '/login',
      query: {
        animate: 'true'
      },
    });
  }
}
</script>

<template>
  <NuxtLayout name="simple">
    <div class="auth">
      <span class="title">Let's start creating.</span>
      <div class="login-options">
        <UIButton
          color="light"
          icon="logos:google-icon"
          class="google-button"
        >
          Continue with Google
        </UIButton>
        <span>OR</span>
        <div class="info-form">
          <UIInput
            label="Email"
            v-model="email"
          />
          <slot />
          <UIButton
            color="dark"
            @click="continueAction"
            class="continue-btn"
          >
            Continue
          </UIButton>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<style scoped lang="scss">
.auth {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  height: 100%;
  width: 100%;

  .title {
    font-size: 1.3rem;
    font-weight: 600;
  }

  .login-options {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    width: 320px;
  }

  span {
    color: #4A4A4A;
    text-align: center;
    font-family: Inter, sans-serif;
    font-size: 0.8rem;
    font-weight: 800;
  }
}

.google-button {
  padding: 0.7rem 4rem;
}

.info-form {
  display: flex;
  flex-direction: column;
  width: 100%;

  .continue-btn {
    margin-top: 1rem;
  }
}
</style>
