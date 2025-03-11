<script setup lang="ts">
// Everything displayed on this page is in the auth layout to allow seamless navigation between login/register

definePageMeta({
  layout: 'auth',
  middleware: 'no-auth'
})

const authValid = useState<boolean>('auth-valid');

onMounted(() => {
  authValid.value = true;
});
</script>

<template>
  <div>
  </div>
</template>
