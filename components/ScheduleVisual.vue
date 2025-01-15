<script setup lang="ts">
import { DateTime } from "luxon";

const props = defineProps<{
  schedule: {
    [date: string]: [
      {
        videoId: string;
        providerId: number;
        to: number[];
        tags: string[];
      },
    ];
  };
}>();

const colorMode = useColorMode();

const { data: providers } = await useLazyFetch<Provider[]>(
  "/api/users/me/linked-accounts",
);

const totalVideosScheduled = computed(() => {
  let total = 0;
  for (const date in props.schedule) {
    total += props.schedule[date].length;
  }
  return total;
});

const fromPlatforms = computed(() => {
  const platforms: number[] = [];
  for (const date in props.schedule) {
    for (const video of props.schedule[date]) {
      if (!platforms.includes(video.providerId)) {
        platforms.push(video.providerId);
      }
    }
  }
  return (providers.value || []).filter((p) => platforms.includes(p.id));
});

const toPlatforms = computed(() => {
  const platforms: {
    [id: number]: number;
  } = {};
  for (const date in props.schedule) {
    for (const video of props.schedule[date]) {
      for (const to of video.to) {
        if (!platforms[to]) {
          platforms[to] = 1;
        } else {
          platforms[to]++;
        }
      }
    }
  }
  const provs: any = [];
  for (const id in platforms) {
    const prov = providers.value?.find((p) => p.id == id);
    prov.count = platforms[id];
    provs.push(prov);
  }
  return provs;
});

const closestDate = computed(() => {
  let closest = new Date(Object.keys(props.schedule)[0]);
  for (const date in props.schedule) {
    if (new Date(date) < closest) {
      closest = new Date(date);
    }
  }
  closest.setHours(0, 0, 0, 0);
  return closest;
});

const furthestDate = computed(() => {
  let furthest = new Date(Object.keys(props.schedule)[0]);
  for (const date in props.schedule) {
    if (new Date(date) > furthest) {
      furthest = new Date(date);
    }
  }
  furthest.setHours(23, 59, 59, 999);
  return furthest;
});

const totalDays = computed(() => {
  return Math.ceil(
    (furthestDate.value.getTime() - closestDate.value.getTime()) / 86400000,
  );
});
</script>

<template>
  <div class="schedule-visual">
    <div class="schedule-flow">
      <div class="schedule-calender">
        <Calender
          :month="closestDate.getMonth() + 1"
          no-numbers
          background-color="var(--background)"
        />
      </div>
      <span class="schedule-month">{{
        DateTime.fromJSDate(closestDate).toFormat("LLLL, y")
      }}</span>
      <div class="provider-flows">
        <div
          v-for="platform in toPlatforms"
          :key="platform.id"
          class="provider-flow"
        >
          <div class="from">
            <SelectedAccountsDisplay
              :accounts="fromPlatforms"
              no-label
              platform-type
              size="large"
            />
          </div>
          <IconArrowRight v-if="colorMode.value === 'light'" class="arrow" />
          <IconArrowRightDark v-else class="arrow" />
          <div class="to">
            <SelectedAccountsDisplay
              :accounts="[platform]"
              no-label
              platform-type
              size="medium"
            />
            <span class="count">{{ platform.count }}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="schedule-stats">
      <span class="stat">{{ totalVideosScheduled }} Videos Scheduled</span>
      <span class="stat">{{ fromPlatforms.length }} Platforms Linked</span>
      <span class="stat">{{ totalDays }} Day Upload Interval</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.schedule-visual {
  border-radius: 24px;
  border: 2px solid var(--secondary);
  width: 500px;
  height: 400px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  .schedule-flow {
    height: 55%;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 100%;
    gap: 8px;

    .schedule-calender {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
      opacity: 0.25;
    }

    .schedule-month {
      z-index: 10;
      font-size: 24px;
      font-weight: 500;
    }

    .provider-flows {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 8px;
      width: 100%;
      z-index: 10;

      .provider-flow {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 16px;

        .arrow {
          width: 30px;
          height: auto;
        }

        .to {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;

          .count {
            font-weight: 600;
            font-size: 14px;
          }
        }
      }
    }
  }

  .schedule-stats {
    height: 45%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 8px;

    .stat {
      font-size: 28px;
      font-weight: 500;
    }
  }
}
</style>
