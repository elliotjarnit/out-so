<script setup lang="ts">
// Shared layout for auth pages which allows smooth transition between login and register fields
import signIn from "~/utils/signIn";

const navigatedTo = ref(false);
const emailState = useState('auth-email');
const passwordState = useState('auth-password');
const usernameState = useState('auth-username');
const router = useRouter();
const route = useRoute();

const dontRenavigate = ref(false);

async function checkIfEmailExists(email: string) {
  const data = await $fetch('/api/auth/user-exists', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })

  return data?.exists || false;
}

async function checkIfUsernameExists(username: string) {
  const data = await $fetch('/api/auth/user-exists', {
    method: 'POST',
    body: JSON.stringify({ username }),
  })

  return data?.exists || false;
}

async function continueAction() {
  if (route.path === '/get-started') {
    navigatedTo.value = true;
    let exists: boolean;
    if (isEmail(emailState.value as string)) {
      exists = await checkIfEmailExists(emailState.value as string);
    } else {
      exists = await checkIfUsernameExists(emailState.value as string);
    }

    if (exists) {
      await router.push({
        path: '/login',
        query: {
          animate: 'true'
        },
      });
    } else {
      await router.push({
        path: '/register',
        query: {
          animate: 'true'
        },
      });

      if (!isEmail) {
        usernameState.value = emailState.value as string;
        emailState.value = '';
        dontRenavigate.value = true;
      }
    }
  } else if (route.path === '/login') {
    if (isEmail(emailState.value as string)) {
      await signIn({
        email: emailState.value as string,
        password: passwordState.value as string,
      })
    } else {
      await signIn({
        username: emailState.value as string,
        password: passwordState.value as string,
      })
    }
  } else if (route.path === '/register') {
    await signUp({
      email: emailState.value as string,
      password: passwordState.value as string,
      username: usernameState.value as string,
    })
  }
}


// Watch email
watch(emailState, (newEmail) => {
  if (route.path !== '/get-started' && navigatedTo.value && !dontRenavigate.value) {
    router.push('/get-started');
    passwordState.value = '';
    usernameState.value = '';
  }
});

// Enter key press
onMounted(() => {
  document.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
      continueAction();
    }
  });
});
</script>

<template>
  <NuxtLayout name="simple">
    <div class="auth">
      <span class="title" v-if="route.path !== '/register'">Let's start creating.</span>
      <span class="title" v-else>Register your account</span>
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
            :label="(route.path === '/register' ? '' : 'Username or ') + 'Email'"
            v-model="emailState"
            @keyup.enter="continueAction"
          />
          <slot />
          <UIButton
            color="dark"
            @click="continueAction"
            class="continue-btn"
          >
            {{ route.path !== '/register' ? 'Continue' : 'Register'}}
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
  transition: all 0.3s;

  .continue-btn {
    margin-top: 1rem;
    transition: all 0.3s;
  }
}
</style>
