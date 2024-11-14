<script setup lang="ts">
import { DateTime } from "luxon";

const { data } = await useAuthedFetch("/api/users/me/tasks", {
  lazy: true,
});

function adjustStatus(status: string) {
  switch (status) {
    case "QUEUED":
    case "WAITING_FOR_DEPLOY":
      return "queued";
    case "EXECUTING":
    case "REATTEMPTING":
    case "DELAYED":
      return "running";
    case "FROZEN":
      return "paused";
    case "COMPLETED":
      return "finished";
    case "CANCELED":
      return "killed";
    case "FAILED":
    case "CRASHED":
    case "INTERRUPTED":
    case "SYSTEM_FAILURE":
    case "EXPIRED":
    default:
      return "error";
  }
}
</script>

<template>
  <div class="task-list">
    <TaskItem
      v-for="task in data?.runs || []"
      :key="task.id"
      :status="adjustStatus(task.status)"
      :created-at="DateTime.fromISO(task.createdAt, { setZone: true })"
      :finished-at="
        task.finishedAt
          ? DateTime?.fromISO(task?.finishedAt, { setZone: true })
          : undefined
      "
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
