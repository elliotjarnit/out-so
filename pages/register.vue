<script setup lang="ts">
definePageMeta({
  layout: 'auth',
  middleware: 'no-auth'
})

const password = useState<string>('auth-password');
const username = useState<string>('auth-username');
const authValid = useState<boolean>('auth-valid');
const passwordConfirm = ref("");
const route = useRoute();
const router = useRouter();

const passwordValid = ref(false);
const passwordsMatch = computed(() => password.value === passwordConfirm.value);

watch([passwordValid, passwordConfirm], () => {
  authValid.value = passwordValid.value && passwordsMatch.value;
});

onMounted(() => {
  authValid.value = passwordValid.value && passwordsMatch.value;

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
</script>

<template>
  <div class="expand-container">
    <div class="expanding-view">
      <UIInput
        label="Username"
        v-model="username"
      />
      <UIInput
        label="Password"
        v-model="password"
        type="password"
      />
      <PasswordValidation
        v-model="password"
        style="margin: 8px 0;"
        @password-valid="passwordValid = true"
        @password-invalid="passwordValid = false"
      />
      <UIInput
        label="Confirm Password"
        v-model="passwordConfirm"
        type="password"
      />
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
  margin-top: -150px !important;
}

.expanding-view {
  display: flex;
  flex-direction: column;
  width: 320px;
  transition: all 0.4s;
  margin-top: 0.5rem;
  gap: 0.5rem;
}

.expanding-view.expanded {
  margin-top: 0.5rem !important;
}
</style>
