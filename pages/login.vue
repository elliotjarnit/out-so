<script setup lang="ts">
definePageMeta({
  layout: 'auth',
  middleware: 'no-auth'
})

const password = useState<string>('auth-password');
const passwordError = useState<string>('auth-password-error');
const authValid = useState<boolean>('auth-valid');
const route = useRoute();
const router = useRouter();

onMounted(() => {
  authValid.value = !!password.value;

  // Check for animate query param
  if (route.query.animate) {
    // Remove animate query param
    router.replace({ query: {} });

    document.querySelector('.expanding-view')?.classList.add('not-expanded');
    setTimeout(() => {
      document.querySelector('.expanding-view')?.classList.add('expanded');
    }, 100);
  }
});

watch(password, () => {
  authValid.value = !!password.value;
});
</script>

<template>
  <div class="expand-container">
    <div class="expanding-view">
      <UIInput
        v-model="password"
        label="Password"
        type="password"
        :error="passwordError"
      />
      <NuxtLink to="/forgot-password" class="forgot-password">
        Forgot your password?
      </NuxtLink>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.expand-container {
  display: flex;
  flex-direction: column;
  width: 320px;
  overflow: hidden;
}

.not-expanded {
  margin-top: -50px !important;
}

.expanding-view {
  display: flex;
  flex-direction: column;
  width: 320px;
  transition: all 0.4s;
  margin-top: 8px;
}

.expanding-view.expanded {
  margin-top: 8px !important;
}

.forgot-password {
  margin-top: 8px;
  text-align: right;
  font-size: 0.73rem;
  text-decoration: none;
  color: var(--text-color);
  font-weight: 500;
}
</style>
