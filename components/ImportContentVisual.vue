<script setup lang="ts">
const props = defineProps<{
  accounts: {
    type: 'tiktok' | 'youtube' | 'instagram';
    data: {
      name: string;
      picture: string;
      videoCount: number;
    }
  }[];
}>();
</script>

<template>
  <div class="import-visual">
    <div class="import-from">
      <div class="account" v-for="account in props.accounts" :key="account.data.name">
        <img :src="account.data.picture" alt="Profile picture" class="pfp" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.import-visual {
  border: 2px solid #D2D2D2;
  border-radius: 36px;
  padding: 1rem;

  display: flex;
  flex-direction: column;
  gap: 1rem;

  .import-from {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
    justify-content: center;
  }
}
</style>
