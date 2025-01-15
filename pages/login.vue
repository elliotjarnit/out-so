<script setup lang="ts">
definePageMeta({
  colorMode: 'dark',
  layout: 'auth',
  middleware: 'no-auth'
})

const password = useState('auth-password');
const passwordError = useState('auth-password-error');
const route = useRoute();
const router = useRouter();

onMounted(() => {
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
        v-model="password"
        label="Password"
        type="password"
        :error="passwordError"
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
  margin-top: -50px !important;
}

.expanding-view {
  display: flex;
  flex-direction: column;
  width: 320px;
  transition: all 0.4s;
  margin-top: 0.5rem;
}

.expanding-view.expanded {
  margin-top: 0.5rem !important;
}
</style>
