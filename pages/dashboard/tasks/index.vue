<script setup lang="ts">
definePageMeta({
  colorMode: 'dark'
})

import { DateTime } from "luxon";

const { data } = await useLazyFetch<any>("/api/users/me/tasks");

const filter = useState("task-filter", () => "all");

const filteredTasks = computed(() => {
  if (filter.value === "all") return data?.value?.tasks;
  return data?.value?.tasks.filter((task: any) => task.status === filter.value.toUpperCase());
});
</script>

<template>
  <div class="page">
    <div class="task-header">
      <span class="title">Current Tasks</span>
      <div class="filters">
        <span class="filter" :class="{selected: filter === 'all'}" @click="filter = 'all'">All</span>
        <span class="filter" :class="{selected: filter === 'running'}" @click="filter = 'running'">Running</span>
        <span class="filter" :class="{selected: filter === 'paused'}" @click="filter = 'paused'">Paused</span>
        <span class="filter" :class="{selected: filter === 'completed'}" @click="filter = 'completed'">Completed</span>
        <span class="filter" :class="{selected: filter === 'killed'}" @click="filter = 'killed'">Killed</span>
      </div>
    </div>
    <div class="task-list">
      <TaskItem
        v-for="task in filteredTasks"
        :key="task.id"
        :status="task.status"
        :created-at="DateTime.fromISO(task.createdAt)"
        :finished-at="
        task.finishedAt
          ? DateTime.fromISO(task?.finishedAt)
          : undefined
      "
        :from-accounts="task.fromAccounts"
        :to-accounts="task.toAccounts.length > 0 ? task.toAccounts : undefined"
        @click="navigateTo(`/dashboard/tasks/${task.id}`)"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.page {
  display: flex;
  flex-direction: column;
  gap: 32px;
  height: 100%;
}

.task-header {
  display: flex;
  flex-direction: column;
  gap: 16px;

  .title {
    font-size: 2rem;
    font-weight: 600;
  }

  .filters {
    display: flex;
    gap: 16px;
    .filter {
      cursor: pointer;
      font-size: 1.2rem;
      font-weight: 200;
      &.selected {
        font-weight: 600;
      }
    }
  }
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  padding-right: 16px;
}
</style>
