<script setup lang="ts">
import { DateTime } from "luxon";

const colorMode = useColorMode();

const { data } = await useLazyFetch<any>("/api/users/me/tasks");
const route = useRoute();

const filter = useState("task-filter", () => "all");

const filteredTasks = computed(() => {
  if (filter.value === "all") return data?.value?.tasks;
  return data?.value?.tasks.filter(
    (task: any) => task.status === filter.value.toUpperCase(),
  );
});

const { data: selectedTask, status } = await useLazyFetch<any>(
  `/api/users/me/tasks/${route.params.id}`,
);

const taskId = route.params.id;
function isSelected(id: string) {
  return id === taskId;
}

const completeVideos = computed(() => {
  return selectedTask?.value?.videos.filter(
    (video: any) => new Date() > new Date(video.scheduledFor),
  );
});

async function killTask() {
  await fetchWithAuth(`/api/users/me/tasks/${route.params.id}/kill`, {
    method: "POST",
  });
}
</script>

<template>
  <div class="page">
    <div class="task-header">
      <span class="title">Current Tasks</span>
      <div class="filters">
        <span
          class="filter"
          :class="{ selected: filter === 'all' }"
          @click="filter = 'all'"
          >All</span
        >
        <span
          class="filter"
          :class="{ selected: filter === 'running' }"
          @click="filter = 'running'"
          >Running</span
        >
        <span
          class="filter"
          :class="{ selected: filter === 'paused' }"
          @click="filter = 'paused'"
          >Paused</span
        >
        <span
          class="filter"
          :class="{ selected: filter === 'completed' }"
          @click="filter = 'completed'"
          >Completed</span
        >
        <span
          class="filter"
          :class="{ selected: filter === 'killed' }"
          @click="filter = 'killed'"
          >Killed</span
        >
      </div>
    </div>
    <div class="task-split">
      <div class="task-list">
        <TaskItem
          v-for="task in filteredTasks"
          :key="task.id"
          :class="{ selected: isSelected(task.id) }"
          :status="task.status"
          :created-at="DateTime.fromISO(task.createdAt)"
          :finished-at="
            task.finishedAt ? DateTime?.fromISO(task?.finishedAt) : undefined
          "
          :from-accounts="task.fromAccounts"
          :to-accounts="
            task.toAccounts.length > 0 ? task.toAccounts : undefined
          "
          @click="
            isSelected(task.id)
              ? navigateTo(`/dashboard/tasks`)
              : navigateTo(`/dashboard/tasks/${task.id}`)
          "
        />
      </div>
      <div v-if="status === 'pending'" class="task-details">
        <div class="loading">
          <UILoading />
        </div>
      </div>
      <div v-else class="task-details">
        <div class="out-logo">
          <img
            class="light-logo"
            src="~/assets/logo/small-dark.png"
            alt="Out Logo"
          />
          <img
            class="dark-logo"
            src="~/assets/logo/small-light.png"
            alt="Out Logo"
          />
        </div>
        <div class="task-info">
          <div class="task-date">
            {{
              DateTime.fromISO(selectedTask?.createdAt).toLocaleString(
                DateTime.DATE_MED,
              )
            }}
            {{
              selectedTask?.finishedAt
                ? `- ${DateTime.fromISO(selectedTask?.finishedAt).toLocaleString(DateTime.DATE_MED)}`
                : ""
            }}
          </div>
          <div class="task-platforms">
            <SelectedAccountsDisplay
              :accounts="selectedTask?.fromAccounts"
              no-label
              platform-type
              size="large"
            />
            <IconArrowRight class="right-arrow light-logo" />
            <IconArrowRightDark class="right-arrow dark-logo" />
            <div
              v-if="
                selectedTask?.toAccounts && selectedTask?.toAccounts.length > 0
              "
              class="to-accounts"
            >
              <div
                v-for="account in selectedTask?.toAccounts"
                :key="account.id"
                class="to-account"
              >
                <PlatformCircle
                  :type="account.type"
                  :picture="account.data.picture"
                  size="50"
                />
                <span class="complete"
                  >{{ completeVideos.length }} /
                  {{ selectedTask?.videos?.length }} Complete</span
                >
              </div>
            </div>
            <div v-else class="to-accounts">
              <img
                src="~/assets/logo/small-dark.png"
                alt="Out Logo"
                class="out-to light-logo"
              />
              <img
                src="~/assets/logo/small-light.png"
                alt="Out Logo"
                class="out-to dark-logo"
              />
            </div>
          </div>
          <div class="task-actions">
            <UIButton
              color="dark"
              :disabled="selectedTask?.status !== 'RUNNING'"
              @click="killTask"
              >Kill</UIButton
            >
          </div>
        </div>
        <div class="task-videos">
          <div
            v-for="video in selectedTask?.videos"
            :key="video.id"
            class="task-video"
          >
            <div class="video-info">
              <img
                src="https://cdn.discordapp.com/attachments/1283580633276219524/1345328296820477972/Image4.png?ex=67c4261c&is=67c2d49c&hm=0f897c90da4e03d0c917f7166ee3ed79edaf73325263f9ee9afa2bd3d7765eb0&"
                alt="Video Thumbnail"
                class="video-thumbnail"
              />
              <span class="video-title">{{ video.title }}</span>
            </div>
            <div class="video-status">
              <span class="scheduled-for">{{
                DateTime.fromISO(video.scheduledFor).toLocaleString(
                  DateTime.DATE_MED,
                )
              }}</span>
              <span class="scheduled-time"
                >At
                {{
                  DateTime.fromISO(video.scheduledFor).toLocaleString(
                    DateTime.TIME_SIMPLE,
                  )
                }}</span
              >
              <div
                v-if="new Date() > new Date(video.scheduledFor)"
                class="status"
              >
                Uploaded
              </div>
              <div v-else class="status">Pending Upload</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;
}

.task-details {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 30%;
  height: fit-content;
  border: 2px solid var(--secondary-border);
  border-radius: 16px;
  padding: 24px;
  position: relative;
  gap: 16px;

  .out-logo {
    position: absolute;
    top: 10px;
    right: 10px;

    img {
      width: 25px;
      height: 25px;
    }
  }

  .task-info {
    display: flex;
    flex-direction: column;
    gap: 24px;

    .task-date {
      font-size: 1.2rem;
      font-weight: 400;
      text-align: center;
    }

    .task-platforms {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;

      .right-arrow {
        width: 2.5rem;
      }

      .to-accounts {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 16px;

        .out-to {
          width: 45px;
          height: 45px;
        }

        .to-account {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;

          .complete {
            font-size: 0.8rem;
            font-weight: 400;
          }
        }
      }
    }

    .task-actions {
      display: flex;
      justify-content: center;
      align-items: center;

      button {
        padding-left: 32px;
        padding-right: 32px;
        border-radius: 50vh;
      }
    }
  }

  .task-videos {
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    height: 100%;
    overflow-y: auto;

    .task-video {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border: 2px solid var(--secondary);
      border-radius: 16px;
      padding: 16px;
      text-align: center;
      width: 100%;
      gap: 8px;

      .video-info {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;

        .video-thumbnail {
          width: 90%;
          aspect-ratio: 16 / 9;
          border-radius: 8px;
        }

        .video-title {
          font-size: 0.9rem;
          font-weight: 600;
        }
      }

      .video-status {
        display: flex;
        flex-direction: column;
        gap: 2px;

        .scheduled-for {
          font-size: 0.8rem;
          font-weight: 600;
        }

        .status {
          font-size: 0.5rem;
          font-weight: 500;
          border-radius: 50vh;
          border: 2px solid var(--opposite);
          padding: 4px 16px;
          margin-top: 8px;
        }

        .scheduled-time {
          font-size: 0.65rem;
          font-weight: 400;
        }
      }
    }
  }
}

.task-split {
  display: flex;
  flex-direction: row;
  gap: 16px;
  height: fit-content;
  width: 100%;
}

@media screen and (max-width: 1300px) {
  .task-split {
    flex-direction: column-reverse;
  }
}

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
    flex-wrap: wrap;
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
  width: 70%;
  max-height: 40rem;
  overflow-y: scroll;
}

@media screen and (max-width: 1300px) {
  .task-list {
    width: 100%;
  }

  .task-details {
    width: 100%;
  }
}
</style>
