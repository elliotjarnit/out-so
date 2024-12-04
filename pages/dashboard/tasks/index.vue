<script setup lang="ts">
import { DateTime } from "luxon";

const { data } = await useAuthedFetch("/api/users/me/tasks", {
  lazy: true,
});
</script>

<template>
  <div class="task-list">
    <TaskItem
      v-for="task in data?.runs || []"
      :key="task.id"
      :status="task.status"
      :created-at="DateTime.fromISO(task.createdAt, { setZone: true })"
      :finished-at="
        task.finishedAt
          ? DateTime?.fromISO(task?.finishedAt, { setZone: true })
          : undefined
      "
      :accounts="[]"
    />
  </div>
</template>

<style scoped lang="scss">
.task-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  padding: 1rem;
}
</style>
