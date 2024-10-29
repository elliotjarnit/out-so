<script setup lang="ts">
definePageMeta({
  layout: 'auth',
  auth: {
    unauthenticatedOnly: true,
    navigateAuthenticatedTo: '/dashboard'
  }
})

const password = useState('auth-password');
const username = useState('auth-username');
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
        label="Password"
        v-model="password"
        type="password"
      />
      <UIInput
        label="Username"
        v-model="username"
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
