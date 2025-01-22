<script setup lang="ts">
import { DateTime } from "luxon";

const props = defineProps<{
  status: TaskStatus;
  createdAt: DateTime;
  finishedAt?: DateTime;
  fromAccounts?: Provider[];
  toAccounts?: Provider[];
}>();

const colorMode = useColorMode();

const progress = computed(() => {
  if (props?.finishedAt) return 1;
  return 0;
});

function formatDate(date: DateTime) {
  return date.toLocaleString(DateTime.DATE_MED);
}
</script>

<template>
  <div class="task-item">
    <div class="task-group">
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
        <div
          v-if="!fromAccounts || fromAccounts.length === 0"
          class="from-accounts"
        >
          <img
            class="out-logo light-logo"
            src="~/assets/logo/small-dark.png"
            alt="Out Logo"
          />
          <img
            class="out-logo dark-logo"
            src="~/assets/logo/small-light.png"
            alt="Out Logo"
          />
        </div>
        <div v-else class="from-accounts">
          <SelectedAccountsDisplay
            :accounts="fromAccounts"
            no-label
            platform-type
            size="large"
          />
        </div>
        <IconArrowRight class="right-arrow light-logo" />
        <IconArrowRightDark class="right-arrow dark-logo" />
        <div v-if="!toAccounts || toAccounts.length === 0" class="to-accounts">
          <img
            class="out-logo light-logo"
            src="~/assets/logo/small-dark.png"
            alt="Out Logo"
          />
          <img
            class="out-logo dark-logo"
            src="~/assets/logo/small-light.png"
            alt="Out Logo"
          />
        </div>
        <div v-else class="to-accounts">
          <SelectedAccountsDisplay
            :accounts="toAccounts"
            no-label
            platform-type
            size="large"
          />
        </div>
      </div>
      <div class="task-videos"></div>
    </div>
    <div class="task-actions">
      <UIButton v-if="status === 'QUEUED'" class="status-button queued">
        Queued
      </UIButton>
      <UIButton v-else-if="status === 'RUNNING'" class="status-button running">
        Running
      </UIButton>
      <UIButton v-else-if="status === 'PAUSED'" class="status-button paused">
        Paused
      </UIButton>
      <UIButton v-else-if="status === 'KILLED'" class="status-button killed">
        Killed
      </UIButton>
      <UIButton
        v-else-if="status === 'COMPLETED'"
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
  border: 2px solid var(--border);
  background-color: var(--primary);
  border-radius: 1rem;
  padding: 1.5rem;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  gap: 1rem;
  cursor: pointer;
  user-select: none;

  &.selected {
    border: 2px solid var(--secondary-border);
  }

  .task-group {
    width: 75%;
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
  }
}

@media screen and (max-width: 1300px) {
  .task-item {
    flex-direction: column;
    gap: 1rem;

    .task-group {
      width: 100%;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;

      .task-videos {
        display: none;
      }
    }
  }
}

.task-details {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  .task-date {
    color: var(--text);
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
    border: 2px solid var(--secondary-border);
    overflow: hidden;
    background-color: var(--background);

    .task-progress {
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      background-color: var(--opposite);
    }

    .task-progress-text {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      mix-blend-mode: difference;
      color: var(--background);
    }
  }
}

.task-accounts {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;

  .out-logo {
    width: 35px;
    height: 35px;
  }

  .right-arrow {
    width: 2.5rem;
  }

  .to-accounts {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.5rem;
  }
}

.task-actions {
  display: flex;
  width: 25%;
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
      background-color: var(--background);
      border: 2px solid #f3c125;
      color: var(--text);
    }

    &.running {
      background-color: var(--opposite);
      color: var(--background);
    }

    &.paused {
      background-color: var(--background);
      border: 2px solid var(--opposite);
      color: var(--text);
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
      color: var(--background);
    }

    &:hover {
      transform: scale(1.1);
    }
  }
}

@media screen and (max-width: 1300px) {
  .task-actions {
    width: 100%;
    flex-direction: row;
    gap: 0.5rem;
  }
}
</style>
