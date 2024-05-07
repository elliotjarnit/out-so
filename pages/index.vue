<script setup lang="ts">
const user = useSupabaseUser();
const supabase = useSupabaseClient();
</script>

<template>
  <div class="front-page">
    <AuthRegisterForm v-if="!user" />
    <div v-else>
      <h1>Welcome, {{ user.email }}</h1>
      <button @click="supabase.auth.signOut">Logout</button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.login {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.front-page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  gap: 1rem;

  h1 {
    font-size: 2rem;
  }
}
</style>
