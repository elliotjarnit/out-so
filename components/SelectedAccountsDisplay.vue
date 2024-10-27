<script setup lang="ts">
const props = defineProps<{
  accounts: {
    type: string;
    data: {
      picture: string;
      name: string;
    };
  }[];
  label?: string;
}>();
</script>

<template>
  <div class="connected-accounts" v-if="accounts?.length > 0">
    <span>{{ label ? label : 'Selected Accounts' }}</span>
    <div class="connected-accounts-list">
      <div v-for="account in accounts" :key="account.type" class="connected-account">
        <img :src="account.data.picture" alt="account.data.name" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.connected-accounts {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  gap: 0.5rem;

  span {
    color: #000;
    font-size: 0.9rem;
    font-weight: 500;
  }

  .connected-accounts-list {
    width: 100%;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-left: -3px;

    .connected-account {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      overflow: hidden;
      border: 3px solid rgb(255, 255, 255);

      &:not(:first-child) {
        margin-left: -1rem;
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }
  }
}
</style>
