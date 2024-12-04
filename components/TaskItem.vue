<script setup lang="ts">
import { DateTime } from "luxon";

defineProps<{
  status: TaskStatus;
  createdAt: DateTime;
  finishedAt?: DateTime;
  accounts: string[];
}>();

const progress = ref(0.3);

function formatDate(date: DateTime) {
  return date.toLocaleString(DateTime.DATE_SHORT);
}
</script>

<template>
  <div class="task-item">
    <div class="task-details">
      <span class="task-date">
        {{ formatDate(createdAt)
        }}{{ finishedAt ? `- ${formatDate(finishedAt)}` : "" }}
      </span>
      <div class="task-progress-bar">
        <div class="task-progress" :style="{ width: `${progress * 100}%` }" />
        <span class="task-progress-text">
          {{ (progress * 100).toFixed(0) }}%
        </span>
      </div>
    </div>
    <div class="task-accounts">
      <SelectedAccountsDisplay :accounts="accounts" />
    </div>
    <div class="task-videos"></div>
    <div class="task-actions">
      <UIButton
        v-if="status === TaskStatus.QUEUED"
        class="status-button queued"
      >
        Queued
      </UIButton>
      <UIButton
        v-else-if="status === TaskStatus.RUNNING"
        class="status-button running"
      >
        Running
      </UIButton>
      <UIButton
        v-else-if="status === TaskStatus.PAUSED"
        class="status-button paused"
      >
        Paused
      </UIButton>
      <UIButton
        v-else-if="status === TaskStatus.KILLED"
        class="status-button killed"
      >
        Killed
      </UIButton>
      <UIButton
        v-else-if="status === TaskStatus.FINISHED"
        class="status-button finished"
      >
        Finished
      </UIButton>
      <UIButton v-else class="status-button error">Error</UIButton>
    </div>
  </div>
</template>

<style scoped lang="scss">
.task-item {
  border: 2px solid #000000;
  border-radius: 1rem;
  padding: 1.5rem;
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 1rem;
}

.task-details {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  .task-date {
    color: #000000;
    font-weight: 500;
    font-size: 0.85rem;
    width: 100%;
    text-align: center;
  }

  .task-progress-bar {
    position: relative;
    width: 100%;
    height: 2rem;
    border-radius: 1rem;
    border: 2px solid #000000;
    overflow: hidden;

    .task-progress {
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      background-color: #000000;
    }

    .task-progress-text {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: #000000;
    }
  }
}

.task-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  .status-button {
    height: 100%;
    width: 100%;
    border-radius: 50vh;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
    border: none;

    &.queued {
      background-color: #ffffff;
      border: 2px solid #f3c125;
      color: #000000;
    }

    &.running {
      background-color: #000000;
      color: #ffffff;
    }

    &.paused {
      background-color: #ffffff;
      border: 2px solid #000000;
      color: #000000;
    }

    &.killed {
      background-color: #ff9595;
      border: 2px solid #ff0000;
      color: #b40000;
    }

    &.finished {
      background-color: #a3ff95;
      border: 2px solid #00ff4d;
      color: #00b41b;
    }

    &.error {
      background-color: #ff0000;
      color: #ffffff;
    }

    &:hover {
      transform: scale(1.1);
    }
  }
}
</style>
