<script setup lang="ts">
import { VueDraggable } from "vue-draggable-plus";
import { DateTime } from "luxon";

const nuxtApp = useNuxtApp();

const page = ref(1);

const { data: videos } = await useLazyFetch<any[]>("/api/users/me/videos", {
  getCachedData(key) {
    return nuxtApp.payload.data[key] || nuxtApp.static.data[key];
  },
  transform: (data) => {
    if (data.length > 0) {
      return data.map((video) => {
        video.selected = false;
        video.disabled = false;
        video["schedule-date"] = false;
        return video;
      });
    }
    return [];
  },
});

const { data: accounts } = await useLazyFetch<
  (Provider & {
    selected: boolean;
    videoCount: number;
  })[]
>("/api/users/me/linked-accounts?videoCount=true", {
  transform: (data) => {
    if (data.length > 0) {
      return data;
    }
    return [];
  },
});

const search = ref("");

const videosToReupload = ref<any[]>([]);

function dragEnd(event: any) {
  const index = videosToReupload.value.findIndex(
    (video) => video.id === event.clonedData.id,
  );
  videosToReupload.value.splice(index, 1);
  if (!videos.value) return;
  videos.value.find((video: any) => video.id === event.clonedData.id).selected =
    false;
}

function dragAdd(event: any) {
  const list = [...videosToReupload.value];
  let index = list.findIndex((video) => video.id === event.clonedData.id);
  list.splice(index, 1);
  index = list.findIndex((video) => video.id === event.clonedData.id);
  if (!videos.value) return;
  if (index !== -1) {
    videosToReupload.value.splice(index, 1);
  } else {
    videos.value.find(
      (video: any) => video.id === event.clonedData.id,
    ).selected = true;
  }
}

const selectedAccounts = computed(() => {
  if (!accounts.value) {
    return [];
  }
  return accounts.value?.filter((account: any) => account.selected);
});

// Reset values incase of page change
onMounted(() => {
  videosToReupload.value = [];
  selectedCalenderDate.value = null;
  schedule.value = {};
  if (videos.value) {
    videos.value.forEach((video: any) => {
      video.selected = false;
      video.disabled = false;
      video["schedule-date"] = false;
    });
  }
});

// Update videosToReupload when video selected status changes
watch(
  () => videos.value,
  (newVideos: any) => {
    if (page.value === 1) {
      videosToReupload.value = newVideos.filter((video: any) => video.selected);
    }
  },
  { deep: true },
);

const selectedCalenderDate = ref<DateTime | null>(null);

// {Date: [video1Id, video2Id, ...]}
const schedule = ref<{
  [key: string]: string[];
}>({});

// Update schedule when videosToReupload changes
watch(
  videosToReupload,
  (newVideos) => {
    if (page.value === 2) {
      newVideos.forEach((video) => {
        if (video["schedule-date"] === true) {
          video["schedule-date"] = selectedCalenderDate.value?.toISO();
        }
      });

      schedule.value = newVideos.reduce((acc, video) => {
        if (video["schedule-date"]) {
          const date = video["schedule-date"];
          if (!acc[date]) {
            acc[date] = [];
          }
          acc[date].push(video.id);
        }
        return acc;
      }, {});
    } else if (page.value === 1) {
      schedule.value = {};

      newVideos.forEach((video) => {
        video["schedule-date"] = false;
      });
    }
  },
  { deep: true },
);

// Update video.disabled when selectedCalenderDate changes. Set to false if selectedCalenderDate != video["schedule-date"]
watch([selectedCalenderDate, page], ([newDate]) => {
  if (page.value === 2) {
    videosToReupload.value.forEach((video) => {
      // If video has a schedule-date and it's not the same as the selectedCalenderDate, disable it
      // Or if selectedCalenderDate is in the past, disable it
      video.disabled =
        video["schedule-date"] && video["schedule-date"] !== newDate?.toISO();

      if ((newDate?.endOf("day") || 0) < DateTime.now().endOf("day")) {
        video.disabled = true;
      }
    });
  } else {
    videosToReupload.value.forEach((video) => {
      video.disabled = false;
    });
  }
});

const unscheduledVideos = computed(() => {
  return videosToReupload.value.filter((video) => !video["schedule-date"]);
});

const dateDetailsPage = ref<DateTime | null>(null);
const dateDetailsMonth = ref(0);

function nextDetailPage() {
  if (!dateDetailsPage.value || page.value === 2) {
    dateDetailsPage.value = DateTime.fromISO(
      Object.keys(schedule.value).sort()[0],
    );
  } else {
    const dates = Object.keys(schedule.value).sort();
    const index = dates.indexOf(dateDetailsPage.value.toISO() as string);
    if (index + 1 < dates.length) {
      dateDetailsPage.value = DateTime.fromISO(dates[index + 1]);
    } else {
      page.value = 4;
    }
  }
  dateDetailsMonth.value = dateDetailsPage.value.month;
  selectedVideoId.value = getVideosFromDate(dateDetailsPage.value)[0]?.id || "";
  console.log(dateDetailsPage.value);
}

function previousDetailPage() {
  if (!dateDetailsPage.value) {
    dateDetailsPage.value = DateTime.fromISO(
      Object.keys(schedule.value).sort()[0],
    );
  } else {
    const dates = Object.keys(schedule.value).sort();
    const index = dates.indexOf(dateDetailsPage.value.toISO() as string);
    if (index - 1 >= 0) {
      dateDetailsPage.value = DateTime.fromISO(dates[index - 1]);
    } else {
      page.value = 2;
    }
  }
  dateDetailsMonth.value = dateDetailsPage.value.month;
  console.log(dateDetailsPage.value);
}

function getVideosFromDate(date: DateTime | null) {
  if (!date) return [];
  return videosToReupload.value.filter((video) => {
    return video["schedule-date"] === date.toISO();
  });
}

// {videoId: DateTime}
const videoTimes = ref<{
  [key: string]: DateTime;
}>({});

function populateVideoTimes() {
  for (const date in schedule.value) {
    for (const videoId of schedule.value[date]) {
      if (
        !videoTimes.value[videoId] ||
        videoTimes.value[videoId].startOf("day") !==
          DateTime.fromISO(date, { setZone: true }).startOf("day")
      ) {
        videoTimes.value[videoId] = DateTime.fromISO(date, {
          setZone: true,
        }).set({
          hour: 12,
          minute: 0,
        });

        if (
          videoTimes.value[videoId].diff(DateTime.now(), "minutes").minutes <
          -30
        ) {
          videoTimes.value[videoId] = DateTime.now().plus({ minutes: 30 });
        }
      }
    }
  }
}

const timeSelectionDialogueOpen = ref(false);
const timeSelectionDialogueVideoId = ref("");

const finalSchedule = computed(() => {
  const scheduleToUpload: {
    [date: string]: [
      {
        videoId: string;
        providerId: number;
        to: number[];
        tags: string[];
      },
    ];
  } = {};

  for (const date in schedule.value) {
    for (const videoId of schedule.value[date]) {
      const dateObj = DateTime.fromISO(date, { setZone: true }).set({
        hour: videoTimes.value[videoId].hour,
        minute: videoTimes.value[videoId].minute,
      });

      const video = videosToReupload.value.find((v) => v.id === videoId);

      const providerId = video.originalProviderId;

      if (!scheduleToUpload[dateObj.toISO() || ""]) {
        scheduleToUpload[dateObj.toISO() || ""] = [
          {
            videoId,
            providerId,
            to: selectedAccounts.value.map((account: any) => account.id),
            tags: videoTags.value[videoId.toString()] || [],
          },
        ];
      } else {
        scheduleToUpload[dateObj.toISO() || ""].push({
          videoId,
          providerId,
          to: selectedAccounts.value.map((account: any) => account.id),
          tags: videoTags.value[videoId.toString()] || [],
        });
      }
    }
  }

  return scheduleToUpload;
});

async function createScheduleTask() {
  const run = await fetchWithAuth("/api/tasks/upload", {
    method: "POST",
    body: {
      schedule: finalSchedule.value,
    },
  });

  await navigateTo("/dashboard/tasks/" + run.id);
}

const filteredVideos = computed<any[]>(() => {
  if (!search.value) return videos.value as any[];
  return (videos.value?.filter((video: any) =>
    video?.title?.toLowerCase()?.includes(search.value?.toLowerCase()),
  ) || []) as any[];
});

const selectedVideoId = ref<string>("");

// { videoId: string[] }
const videoTags = ref<{ [key: string]: string[] }>({});
const creatingTag = ref(false);
const tagInput = ref("");

function populateVideoTags() {
  for (const date in schedule.value) {
    for (const videoId of schedule.value[date]) {
      videoTags.value[videoId] = videosToReupload.value.find(
        (video) => video.id === videoId,
      ).tags || ['out.so'];
    }
  }
}

function showTagInput(event: MouseEvent) {
  const target = event.target as HTMLElement;
  if (target.classList.contains("tag")) return;
  if (target.classList.contains("tag-remove")) return;
  if (target.classList.contains("tag-input")) return;
  if (target.classList.contains("tag-text")) return;
  if (target.classList.contains("tag-remove-icon")) return;

  creatingTag.value = true;
  tagInput.value = "";
  setTimeout(() => {
    const input = document.querySelector(".tag-input") as HTMLInputElement;
    input.focus();
    input.select();
  }, 100);
}

function removeTag(index: number) {
  videoTags.value[selectedVideoId.value].splice(index, 1);

  setTimeout(() => {
    creatingTag.value = false;
  }, 20);
}

function addTag() {
  if (tagInput.value.trim() === "") {
    creatingTag.value = false;
    return;
  }
  videoTags.value[selectedVideoId.value].push(tagInput.value.trim());
  creatingTag.value = false;
  tagInput.value = "";
}

function hideTagInput() {
  creatingTag.value = false;

  setTimeout(() => {
    creatingTag.value = false;
  }, 20);
}

function autoSchedule(everyXDays: number) {
  schedule.value = {};

  for (const video in videosToReupload.value) {
    videosToReupload.value[video]["schedule-date"] = null;
  }

  let date = DateTime.now().startOf("day");
  for (const video in videosToReupload.value) {
    selectedCalenderDate.value = date;
    videosToReupload.value[video]["schedule-date"] = date.toISO();
    schedule.value[date.toISO()] = [videosToReupload.value[video].id];
    date = date.plus({ days: everyXDays });
  }
}
</script>

<template>
  <div class="container">
    <div class="header">
      <span v-if="page !== 4">{{ page === 1 ? "Reupload" : "Schedule" }}</span>
      <UIInput
        v-if="page === 1"
        v-model="search"
        label="Search by title"
        class="search"
      />
    </div>
    <div v-if="page === 1" class="page-1">
      <VideoGrid
        v-model="filteredVideos"
        class="video-grid"
        drag-drop
        selectable
      />
      <div class="reupload">
        <Card class="drag-drop">
          <ClientOnly>
            <VueDraggable
              v-model="videosToReupload"
              group="videos"
              class="videos-draggable"
              :sort="false"
              :animation="150"
              @end="dragEnd"
              @add="dragAdd"
            >
              <VideoCard
                v-for="video in videosToReupload"
                :id="video.id"
                :key="video.id"
                :title="video.title"
                :uploaded-to="video.uploadedTo"
                dont-navigate
              />
            </VueDraggable>
          </ClientOnly>
          <div v-if="videosToReupload.length < 1" class="dashed">
            <span>Drag and Drop Videos</span>
          </div>
        </Card>
        <div class="arrow">
          <IconArrowRight />
        </div>
        <div class="upload-to">
          <Card class="providers">
            <UISelect
              v-for="account in accounts"
              :key="account.id"
              v-model="account.selected"
              class="provider"
              :blank="true"
              circle-size="16"
            >
              <div class="import-select">
                <PlatformCircle
                  :type="account.type"
                  :picture="account.data?.picture"
                  size="33"
                />
                <div class="connect-info">
                  <span>{{ account.data?.name }}</span>
                </div>
              </div>
            </UISelect>
          </Card>
          <div class="actions">
            <SelectedAccountsDisplay
              v-if="selectedAccounts.length > 0"
              :accounts="selectedAccounts"
            />
            <div v-else style="height: 65px" />
            <UIButton
              color="dark"
              :disabled="
                selectedAccounts.length < 1 || videosToReupload.length < 1
              "
              @click="page = 2"
            >
              Next
            </UIButton>
          </div>
        </div>
      </div>
    </div>
    <div v-else-if="page === 2" class="page-2">
      <ScheduleCalender
        v-model="selectedCalenderDate"
        :schedule="schedule"
        @click-every-day="autoSchedule(1)"
        @click-every-other-day="autoSchedule(2)"
      />
      <div class="lower">
        <VideoGrid
          v-model="videosToReupload"
          class="video-grid"
          selected-prop="schedule-date"
          :disabled="!selectedCalenderDate"
          selectable
        />
        <div class="actions">
          <UIButton
            color="dark"
            :disabled="unscheduledVideos.length > 0"
            @click="
              () => {
                populateVideoTimes();
                populateVideoTags();
                nextDetailPage();
                page = 3;
              }
            "
          >
            Next
          </UIButton>
          <UIButton color="light" @click="page = 1">Back</UIButton>
        </div>
      </div>
    </div>
    <div v-else-if="page === 3" class="page-3">
      <Card class="schedule-calender">
        <Calender
          v-model="dateDetailsPage"
          :month="dateDetailsMonth || 0"
          :schedule="schedule"
          :days-in-row="4"
          flexible
        />
      </Card>
      <div class="upload-details">
        <div class="upload-time">
          <span class="title"
            >Upload Times for
            {{ dateDetailsPage?.toFormat("LL/dd/yyyy") }}</span
          >
          <Card class="details">
            <div class="video-preview">
              <img
                :src="
                  getVideosFromDate(dateDetailsPage).find(
                    (video) => video.id === selectedVideoId,
                  )?.thumbnail
                "
                alt="Video Thumbnail"
              />
            </div>
            <div class="videos">
              <div
                v-for="video in getVideosFromDate(dateDetailsPage)"
                :key="video.id"
                class="video"
                @click="selectedVideoId = video.id"
              >
                <div
                  class="video-details"
                  :class="{ selected: selectedVideoId === video.id }"
                >
                  <span class="video-title">{{ video.title }}</span>
                  <span class="video-subtitle"
                    >Scheduled for
                    {{ dateDetailsPage?.toFormat("LL/dd/yyyy") }}</span
                  >
                  <span class="video-subtitle"
                    >At {{ videoTimes[video.id]?.toFormat("hh:mm a") }}</span
                  >
                </div>
                <div class="time-display">
                  <TimeDisplayClock
                    v-model="videoTimes[video.id]"
                    :size="100"
                    @click="
                      () => {
                        timeSelectionDialogueOpen = true;
                        timeSelectionDialogueVideoId = video.id;
                      }
                    "
                  />
                </div>
              </div>
            </div>
            <UIModal v-model="timeSelectionDialogueOpen">
              <TimePicker
                v-model="videoTimes[timeSelectionDialogueVideoId]"
                :oldest-date="DateTime.now().plus({ minutes: 15 })"
                @close="timeSelectionDialogueOpen = false"
              />
            </UIModal>
          </Card>
        </div>
        <div class="more-details">
          <div class="video-tags">
            <span class="title">Video Tags</span>
            <Card class="tags" @click="showTagInput">
              <div
                v-for="(tag, index) in videoTags[selectedVideoId]"
                :key="index"
                class="tag"
              >
                <span class="tag-text">#{{ tag }}</span>
                <div class="tag-remove" @click="removeTag(index)">
                  <Icon name="material-symbols:cancel-outline" />
                </div>
              </div>
              <div v-if="creatingTag" class="tag">
                <span class="tag-text">
                  #
                  <input
                    v-model="tagInput"
                    class="tag-input"
                    size="1"
                    @input="
                      (event) => {
                        // @ts-ignore
                        event.target.size =
                          event.target.value.length > 0
                            ? event.target.value.length
                            : 1;
                      }
                    "
                    @keydown.enter="addTag"
                  />
                </span>
                <div class="tag-remove" @click="hideTagInput">
                  <Icon
                    class="tag-remove-icon"
                    name="material-symbols:cancel-outline"
                  />
                </div>
              </div>
            </Card>
          </div>
          <div class="actions">
            <UIButton color="dark" @click="nextDetailPage"> Next </UIButton>
            <UIButton color="light" @click="previousDetailPage">
              Back
            </UIButton>
          </div>
        </div>
      </div>
    </div>
    <div v-else-if="page === 4" class="page-4">
      <div class="visual">
        <span class="title">Finalize</span>
        <ScheduleVisual :schedule="finalSchedule" />
        <div class="actions">
          <UIButton color="light" @click="page = 3"> Back </UIButton>
          <UIButton color="dark" @click="createScheduleTask"> Finish </UIButton>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

.header {
  font-size: 2rem;
  font-weight: 600;
  margin-bottom: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .search {
    width: 300px;
  }
}

.videos-draggable {
  padding: 1rem;
}

.page-1 {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
  overflow: hidden;

  .video-grid {
    flex-basis: 65%;
  }

  .reupload {
    flex-basis: 35%;
    display: flex;
    width: 100%;

    .drag-drop {
      flex-basis: 45%;
      position: relative;
      padding: 2rem;

      .videos-draggable {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
        grid-template-rows: repeat(auto-fill, 150px);
        gap: 1rem;
        flex: 1 1 auto;
        overflow-y: auto;
        user-select: none;

        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 100;
      }

      .dashed {
        width: 100%;
        height: 100%;

        position: relative;
        display: flex;
        justify-content: center;
        align-items: center;

        --b: 2px;
        --s: 17px;
        --c1: #c0c0c0;
        --c2: transparent;

        &:before {
          content: "";
          position: absolute;
          inset: 0;
          padding: var(--b);
          background: repeating-conic-gradient(var(--c1) 0 25%, var(--c2) 0 50%)
            0 0 / var(--s) var(--s) round;
          mask:
            linear-gradient(#000000 0px, #000000 0px) content-box,
            linear-gradient(#000000 0px, #000000 0px);
          mask-composite: exclude;

          border-radius: 15px;
        }

        span {
          font-size: 1.2rem;
          font-weight: 400;
          color: #c0c0c0;
        }
      }
    }

    .arrow {
      flex-basis: 10%;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 1.5rem 1.5rem;
      border-radius: 10px;
    }

    .upload-to {
      flex-basis: 45%;

      display: flex;
      flex-direction: column;
      gap: 1rem;

      .providers {
        width: 100%;
        height: 100%;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
        grid-template-rows: repeat(auto-fill, 75px);
        gap: 0.5rem;
        overflow-y: auto;

        .provider {
          height: 75px;
        }
      }

      .actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
      }
    }
  }
}

.page-2 {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
  position: relative;

  .lower {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;

    .actions {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      padding: 2rem;

      button {
        padding: 0.7rem 3.5rem;
      }
    }
  }
}

.page-3 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  height: 100%;
  align-items: center;

  .schedule-calender {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 2rem;
  }

  .upload-details {
    display: grid;
    grid-template-rows: 2fr 1fr;
    height: 100%;

    gap: 1rem;

    .upload-time {
      display: flex;
      flex-direction: column;
      gap: 1rem;

      .title {
        font-size: 1.7rem;
        font-weight: 500;
      }

      .details {
        display: grid;
        grid-template-columns: 3fr 4fr;
        gap: 2rem;
        padding: 1.5rem;

        .video-preview {
          padding: 0.5rem 0;
          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: 0.5rem;
          }
        }

        .videos {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 2rem;
          height: 100%;

          .video {
            display: flex;
            gap: 1.5rem;
            align-items: center;
            cursor: pointer;

            .video-details {
              display: flex;
              flex-direction: column;
              padding: 12px 0;
              border-bottom: 2px solid transparent;
              user-select: none;

              &.selected {
                border-bottom: 2px solid #c0c0c0;
              }

              .video-title {
                font-size: 1.1rem;
                font-weight: 500;
              }

              .video-subtitle {
                font-size: 0.8rem;
                font-weight: 400;
              }
            }

            .time-display {
              display: flex;
              justify-content: center;
              align-items: center;
              cursor: pointer;
            }
          }
        }
      }
    }
  }

  .more-details {
    display: flex;

    .video-tags {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      width: 100%;

      .title {
        font-size: 1.7rem;
        font-weight: 500;
      }

      .tags {
        padding: 0.75rem;
        height: 100%;
        width: 100%;
        cursor: pointer;

        .tag {
          margin: 0.25rem;
          padding: 4px 10px;
          background-color: #000000;
          color: #ffffff;
          border-radius: 1rem;
          text-align: center;
          line-height: 24px;
          user-select: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 1px;

          .tag-text {
            font-size: 0.9rem;
            font-weight: 400;

            input {
              border: none;
              outline: none;
              background-color: transparent;
              color: #ffffff;
              font-size: 0.9rem;
              font-weight: 400;
              font-family: monospace;
            }
          }

          .tag-remove {
            cursor: pointer;
            display: flex;
            justify-content: center;
            align-items: center;
            width: 1.5rem;
            height: 1.5rem;
          }
        }
      }
    }

    .actions {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      width: 40%;

      button {
        width: 100%;
      }
    }
  }
}

.page-4 {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;

  .visual {
    width: 500px;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    gap: 32px;

    .title {
      font-size: 2.2rem;
      font-weight: 600;
    }

    .actions {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 16px;
      width: 100%;
      padding: 0 48px;

      button {
        width: 100%;
      }
    }
  }
}

.import-select {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  flex-direction: row;
  width: 100%;
  gap: 0.8rem;
  position: relative;
  padding: 1.2rem;

  .connect-info {
    display: flex;
    flex-direction: column;

    span {
      color: #000;
      font-family: Inter, sans-serif;
      font-size: 0.6rem;
      font-weight: 500;
    }
  }
}
</style>
