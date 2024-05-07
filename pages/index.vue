<script setup lang="ts">
const user = useSupabaseUser();
const supabase = useSupabaseClient();

async function logout() {
  await supabase.auth.signOut();
}
</script>

<template>
  <div class="front-page">
    <div v-if="!user" class="no-auth">
      <UButton to="/login">Login</UButton>
      <UButton to="/register">Register</UButton>
    </div>
    <div v-else class="auth">
      <h1>Welcome, {{ user.email }}</h1>
      <UButton @click="logout">Logout</UButton>
    </div>
  </div>
</template>

<style scoped lang="scss">

.front-page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  gap: 1rem;
  flex-direction: column;

  .no-auth {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    align-items: center;
  }

  .auth {
    display: flex;
    gap: 1rem;
    flex-direction: column;
    align-items: center;

    h1 {
      font-size: 2rem;
    }
  }
}
</style>
