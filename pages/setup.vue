<script setup lang="ts">
definePageMeta({
  layout: 'simple',
  colorMode: 'light',
})

const supabase = useSupabaseClient();
const user = await supabase.auth.getUser();

console.log('user', user.data.user);
</script>

<template>
  <div class="main">
    <div class="info">
      <h1>Get Started</h1>
      <p>Already have an account? <NuxtLink to="/login">Login</NuxtLink></p>
    </div>
  </div>
</template>

<style scoped lang="scss">

</style>
