<script setup lang="ts">
import type { NuxtError } from "#app";

defineProps({
  error: Object as () => NuxtError,
});

const route = useRoute();
</script>

<template>
  <div class="page">
    <NuxtLayout
      :name="route.path.startsWith('/dashboard') ? 'dashboard' : 'default'"
    >
      <div class="error">
        <span class="error-code">{{ error?.statusCode ?? 404 }}</span>
        <span class="error-message">{{ error?.message ?? 'Page not found' }}</span>
      </div>
    </NuxtLayout>
  </div>
</template>

<style lang="scss" scoped>
.page {
  display: flex;
  gap: 0;
  margin: 0;
  width: 100%;
}

.error {
  height: 100%;
  width: 100%;
  gap: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  .error-code {
    font-size: 10rem;
    font-weight: 600;
  }
  .error-message {
    font-size: 2rem;
    font-weight: 400;
    text-align: center;
    max-width: 800px;
  }
}
</style>
