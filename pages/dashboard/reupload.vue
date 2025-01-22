<script setup lang="ts">
import { VueDraggable } from "vue-draggable-plus";
import { DateTime } from "luxon";

const nuxtApp = useNuxtApp();

const page = ref(1);

const colorMode = useColorMode();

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
  selectedCalendarDate.value = null;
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

const selectedCalendarDate = ref<DateTime | null>(null);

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
          video["schedule-date"] = selectedCalendarDate.value?.toISO();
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

// Update video.disabled when selectedCalendarDate changes. Set to false if selectedCalendarDate != video["schedule-date"]
watch([selectedCalendarDate, page], ([newDate]) => {
  if (page.value === 2) {
    videosToReupload.value.forEach((video) => {
      // If video has a schedule-date and it's not the same as the selectedCalendarDate, disable it
      // Or if selectedCalendarDate is in the past, disable it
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

function page2() {
  page.value = 2;
  const element = document.getElementsByClassName("content")[0];

  element.scrollTop = 0;
}

function nextDetailPage() {
  const element = document.getElementsByClassName("content")[0];

  console.log("element ", element);

  if (element) element.scrollTop = 0;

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

function populateVideoTags() {
  for (const date in schedule.value) {
    for (const videoId of schedule.value[date]) {
      videoTags.value[videoId] = videosToReupload.value.find(
        (video) => video.id === videoId,
      ).tags || ["out.so"];
    }
  }
}

function autoSchedule(everyXDays: number) {
  schedule.value = {};

  for (const video in videosToReupload.value) {
    videosToReupload.value[video]["schedule-date"] = null;
  }

  let date = DateTime.now().startOf("day");
  for (const video in videosToReupload.value) {
    selectedCalendarDate.value = date;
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
          <IconArrowRight class="light-logo" />
          <IconArrowRightDark class="dark-logo" />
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
              @click="page2()"
            >
              Next
            </UIButton>
          </div>
        </div>
      </div>
    </div>
    <div v-else-if="page === 2" class="page-2">
      <ScheduleCalendar
        v-model="selectedCalendarDate"
        :schedule="schedule"
        @click-every-day="autoSchedule(1)"
        @click-every-other-day="autoSchedule(2)"
      />
      <div class="lower">
        <VideoGrid
          v-model="videosToReupload"
          class="video-grid"
          selected-prop="schedule-date"
          :disabled="!selectedCalendarDate"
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
      <Card class="schedule-calendar">
        <Calendar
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
                :class="{ selected: selectedVideoId === video.id }"
                @click="selectedVideoId = video.id"
              >
                <div class="video-details">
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
            <Card style="padding: 0.75rem">
              <TagEditor v-model="videoTags[selectedVideoId]" />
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

@media screen and (max-width: 540px) {
  .header {
    flex-direction: column;
    gap: 1rem;

    input {
      width: 100%;
    }
  }
}

.videos-draggable {
  padding: 1rem;
}

.page-1 {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  overflow: visible;
  position: relative;
  height: fit-content;
  min-height: calc(100% - 50px) !important;

  .video-grid {
    height: 50vh;
  }

  .reupload {
    display: flex;
    width: 100%;

    .drag-drop {
      height: 15rem;
      flex-basis: 45%;
      position: relative;
      padding: 2rem;

      .videos-draggable {
        display: grid;
        grid-template-columns: repeat(auto-fill, 225px);
        grid-template-rows: repeat(auto-fill, 160px);
        gap: 0.5rem;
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
        --c1: var(--secondary-border);
        --c2: transparent;

        &:before {
          content: "";
          position: absolute;
          inset: 0;
          padding: var(--b);
          background: repeating-conic-gradient(var(--c1) 0 25%, var(--c2) 0 50%)
            0 0 / var(--s) var(--s) round;
          mask:
            linear-gradient(var(--opposite) 0px, var(--opposite) 0px)
              content-box,
            linear-gradient(var(--opposite) 0px, var(--opposite) 0px);
          mask-composite: exclude;

          border-radius: 15px;
        }

        span {
          font-size: 1.2rem;
          font-weight: 400;
          color: var(--mid);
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

@media screen and (max-width: 1200px) {
  .page-1 {
    padding-bottom: 1rem;

    .video-grid {
      height: 22rem;
    }

    .reupload {
      gap: 1rem;
      height: 30rem;

      .drag-drop {
        flex-basis: 50%;

        .videos-draggable {
          grid-template-columns: 1fr;
        }
      }

      .upload-to {
        flex-basis: 50%;
      }

      .arrow {
        display: none;
      }
    }
  }
}

@media screen and (max-width: 700px) {
  .page-1 {
    .reupload {
      flex-direction: column;
      gap: 1rem;
    }
  }
}

.page-2 {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  position: relative;
  height: fit-content;
  min-height: calc(100% - 50px) !important;
  padding-bottom: 1rem;

  .lower {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
    gap: 1rem;

    .actions {
      display: flex;
      flex-direction: column;
      gap: 1rem;

      button {
        padding: 0.7rem 3.5rem;
      }
    }
  }
}

@media screen and (max-width: 550px) {
  .page-2 {
    .lower {
      flex-direction: column;

      .actions {
        padding: 1rem;
        width: 100%;

        button {
          word-wrap: 100%;
        }
      }
    }
  }
}

.page-3 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  position: relative;
  height: fit-content;
  min-height: calc(100% - 50px) !important;
  padding-bottom: 1rem;

  .schedule-calendar {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 2rem;
  }

  .upload-details {
    display: flex;
    flex-direction: column;
    position: relative;
    height: fit-content;
    min-height: 100% !important;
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
          img {
            width: 100%;
            height: 40vh;
            object-fit: cover;
            border-radius: 0.5rem;
          }
        }

        .videos {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          max-height: 52vh;
          overflow-y: scroll;

          .video {
            display: flex;
            gap: 1.5rem;
            align-items: center;
            justify-content: space-between;
            cursor: pointer;
            border: 2px solid var(--border);
            padding: 12px 0;
            background-color: var(--secondary);
            padding: 1rem;
            border-radius: 24px;
            max-width: 100%;

            &.selected {
              border: 2px solid var(--secondary-border);
            }

            .video-details {
              display: flex;
              flex-direction: column;
              user-select: none;

              .video-title {
                font-size: 1.1rem;
                font-weight: 500;
                word-break: break-all;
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
    align-items: stretch;
    gap: 2rem;
    height: 100%;
    flex-grow: 1;

    .video-tags {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      width: 100%;
      flex-grow: 1;

      .card {
        height: 100%;
      }

      .title {
        font-size: 1.7rem;
        font-weight: 500;
      }
    }

    .actions {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: end;
      gap: 1rem;
      width: 40%;

      button {
        width: 100%;
      }
    }
  }
}

@media screen and (max-width: 1400px) {
  .page-3 {
    display: flex;
    flex-direction: column;
    padding-bottom: 1rem;

    .schedule-calendar {
      padding: 1rem;
    }

    .upload-details {
      .upload-time {
        .details {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
      }
    }

    .more-details {
      flex-direction: column;

      .actions {
        width: 100%;
      }
    }
  }
}

@media screen and (max-width: 500px) {
  .page-3 {
    .upload-details {
      .upload-time {
        .details {
          .videos {
            .video {
              flex-direction: column;
            }
          }
        }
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
      color: var(--text);
      font-family: Inter, sans-serif;
      font-size: 0.75rem;
      font-weight: 500;
    }
  }
}
</style>
