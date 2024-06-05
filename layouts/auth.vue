<script setup lang="ts">
// Shared layout for auth pages which allows smooth transition between login and register fields

const emailState = useState('auth-email');
const passwordState = useState('auth-password');
const usernameState = useState('auth-username');
const router = useRouter();
const route = useRoute();
const supabase = useSupabaseClient();
const user = useSupabaseUser();

if (user.value) {
  router.push('/dashboard');
}

async function checkIfEmailExists(email: string) {
  const { data, error }  = await supabase.from('emails').select('email').eq('email', email);
  if (error) {
    return false;
  }
  return data.length > 0;
}

async function continueAction() {
  let error;
  if (route.path === '/get-started') {
    if (await checkIfEmailExists(emailState.value as string)) {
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
    }
  } else if (route.path === '/login') {
    const auth = await supabase.auth.signInWithPassword({
      email: emailState.value as string,
      password: passwordState.value as string,
    });
    error = auth.error;

    if (!error && auth.data.session) {
      await router.push('/dashboard');
    }
  } else if (route.path === '/register') {
    const auth = await supabase.auth.signUp({
      email: emailState.value as string,
      password: passwordState.value as string,
      options: {
        data: {
          username: usernameState.value as string,
          setupApp: true
        },
      },
    });
    error = auth.error;
  }

  if (error) {
    console.error(error);
  }
}


// Watch email
watch(emailState, (newEmail) => {
  if (route.path !== '/get-started') {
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
            v-model="emailState"
            @keyup.enter="continueAction"
          />
          <slot />
          <UIButton
            color="dark"
            @click="continueAction"
            class="continue-btn"
          >
            {{ $route.path !== '/register' ? 'Continue' : 'Register'}}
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
