<script setup lang="ts">
// Shared layout for auth pages which allows smooth transition between login and register fields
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

  return data.exists;
}

async function checkIfUsernameExists(username: string) {
  const data = await $fetch('/api/auth/user-exists', {
    method: 'POST',
    body: JSON.stringify({ username }),
  })

  return data.exists;
}

const validateEmail = (email) => {
  return String(email)
    .toLowerCase()
    .match(
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    );
};

async function continueAction() {
  console.log('continueAction')
  const isEmail = validateEmail(emailState.value)
  if (route.path === '/get-started') {
    navigatedTo.value = true;
    let exists = false;
    if (isEmail) {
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
    let body = {};
    if (isEmail) {
      body = {
        email: emailState.value as string,
        password: passwordState.value as string,
      }
    } else {
      body = {
        username: emailState.value as string,
        password: passwordState.value as string,
      }
    }

    const auth = await fetchWithAuth('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    if (auth) {
      await router.push('/dashboard');
    }
  } else if (route.path === '/register') {
    const auth = await fetchWithAuth('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email: emailState.value as string,
        password: passwordState.value as string,
        username: usernameState.value as string,
      }),
    });

    if (auth) {
      await router.push('/dashboard');
    }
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
      <span class="title" v-if="$route.path !== '/register'">Let's start creating.</span>
      <span class="title" v-else>Register your account</span>
      <div class="login-options">
        <UiButton
          color="light"
          icon="logos:google-icon"
          class="google-button"
        >
          Continue with Google
        </UiButton>
        <span>OR</span>
        <div class="info-form">
          <UiInput
            :label="(route.path === '/register' ? '' : 'Username or ') + 'Email'"
            v-model="emailState"
            @keyup.enter="continueAction"
          />
          <slot />
          <UiButton
            color="dark"
            @click="continueAction"
            class="continue-btn"
          >
            {{ route.path !== '/register' ? 'Continue' : 'Register'}}
          </UiButton>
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
