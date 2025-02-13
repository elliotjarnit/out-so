<script setup lang="ts">
const open = ref(true);

const { data: accounts } = await useFetch<(Provider & { import?: boolean })[]>(
  "/api/users/me/linked-accounts?videoCount=true",
  {
    transform: (data) => {
      if (data.length > 0) {
        return [...data, ...data];
      }
      return [];
    },
  },
);
</script>

<template>
  <div class="main">
    <div class="calendar">
      <ImportContentVisual :accounts="accounts" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.calendar {
  width: 80%;
  height: 60%;
  display: flex;
  align-content: center;
  justify-content: center;
}
</style>
