<script setup lang="ts">
// Everything displayed on this page is in the auth layout to allow seamless navigation between login/register

definePageMeta({
  layout: 'auth',
  auth: {
    unauthenticatedOnly: true,
    navigateAuthenticatedTo: '/dashboard'
  }
})
</script>

<template>
  <div>
  </div>
</template>
