<script setup lang="ts">
// Shared layout for auth pages which allows smooth transition between login and register fields

const navigatedTo = ref(false);
const emailState = useState<string>("auth-email");
const passwordState = useState<string>("auth-password");
const usernameState = useState<string>("auth-username");
const authValid = useState<boolean>('auth-valid');
const router = useRouter();
const route = useRoute();
const emailError = ref("");
const passwordError = useState<string>("auth-password-error");
const authClient = useAuth();
const loading = ref(false);

const dontRenavigate = ref(false);

async function checkIfEmailExists(email: string) {
  const data = await $fetch("/api/auth/user-exists", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

  return data?.exists || false;
}

async function checkIfUsernameExists(username: string) {
  const data = await $fetch("/api/auth/user-exists", {
    method: "POST",
    body: JSON.stringify({ username }),
  });

  return data?.exists || false;
}

async function continueAction() {
  emailError.value = "";
  passwordError.value = "";
  dontRenavigate.value = false;
  loading.value = true;

  try {
    if (route.path === "/get-started") {
      navigatedTo.value = true;
      let exists: boolean;
      if (isEmail(emailState.value as string)) {
        exists = await checkIfEmailExists(emailState.value as string);
      } else {
        exists = await checkIfUsernameExists(emailState.value as string);
      }

      if (exists) {
        await router.push({
          path: "/login",
          query: {
            animate: "true",
          },
        });
      } else {
        if (!isEmail(emailState.value as string)) {
          usernameState.value = emailState.value as string;
          emailState.value = "";
          dontRenavigate.value = true;
        }

        await router.push({
          path: "/register",
          query: {
            animate: "true",
          },
        });
      }
    } else {
      let error;
      if (route.path === "/login") {
        if (isEmail(emailState.value as string)) {
          error = await signIn({
            email: emailState.value as string,
            password: passwordState.value as string,
          });
        } else {
          error = await signIn({
            username: emailState.value as string,
            password: passwordState.value as string,
          });
        }
      } else if (route.path === "/register") {
        error = await signUp({
          email: emailState.value as string,
          password: passwordState.value as string,
          username: usernameState.value as string,
        });
      }

      if (error) {
        passwordError.value = error?.error?.message || "Error";
      }
    }
  } catch (e) {
    console.error(e);
    if (e instanceof Error) {
      emailError.value = e.message;
    } else {
      emailError.value = "An error occurred";
    }
  } finally {
    loading.value = false;
  }
}

// Watch email
watch(emailState, () => {
  if (
    route.path !== "/get-started" &&
    navigatedTo.value &&
    !dontRenavigate.value
  ) {
    router.push("/get-started");
    passwordState.value = "";
    usernameState.value = "";
  }
});

onMounted(async () => {
  // Enter key press
  document.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if (e.key === "Enter") {
      continueAction();
    }
  });

  // Google one tap
  await authClient.oneTap({
    callbackURL: "/dashboard",
  });
});

async function loginWithGoogle() {
  await authClient.signIn.social({
    provider: "google",
    callbackURL: "/dashboard",
  });
}
</script>

<template>
  <NuxtLayout name="simple">
    <div class="auth">
      <span v-if="route.path !== '/register'" class="title">
        Let's start creating.
      </span>
      <span v-else class="title">Register your account</span>
      <div class="login-options">
        <UIButton
          color="light"
          icon="logos:google-icon"
          class="google-button"
          @click="loginWithGoogle"
        >
          Continue with Google
        </UIButton>
        <span>OR</span>
        <div class="info-form">
          <UIInput
            v-model="emailState"
            :label="
              (route.path === '/register' ? '' : 'Username or ') + 'Email'
            "
            :error="emailError"
          />
          <slot />
          <UIButton
            color="dark"
            class="continue-btn"
            @click="continueAction"
            :disabled="!emailState || !authValid"
          >
            {{ route.path !== "/register" ? "Continue" : "Register" }}
          </UIButton>
        </div>
      </div>
      <div class="disclosure">
        By continuing to Out, you agree to the
        <NuxtLink to="/legal/tos">Terms & Conditions</NuxtLink>
          and
        <NuxtLink to="/legal/privacy">Privacy Policy</NuxtLink>
      </div>
    </div>
  </NuxtLayout>
</template>

<style scoped lang="scss">
.disclosure {
  font-weight: 300;
  color: var(--text);
  font-size: 0.6rem;
  text-align: center;
  position: absolute;
  bottom: 64px;

  a {
    color: var(--text);
    opacity: 0.7;
    text-decoration: none;
  }
}

.auth {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: var(--background);
  gap: 1rem;
  height: 100%;
  width: 100%;
  position: relative;

  .title {
    font-size: 1.3rem;
    font-weight: 600;
    color: var(--text);
  }

  .login-options {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    width: 320px;
  }

  span {
    color: #4a4a4a;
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
