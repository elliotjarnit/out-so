<script setup lang="ts">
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

const totalVideosScheduled = computed(() => {
  let total = 0;
  for (const date in props.schedule) {
    total += props.schedule[date].length;
  }
  return total;
});

const totalPlatforms = computed(() => {
  const platforms: number[] = [];
  for (const date in props.schedule) {
    for (const video of props.schedule[date]) {
      if (!platforms.includes(video.providerId)) {
        platforms.push(video.providerId);
      }
    }
  }
  return platforms.length;
});

const closestDate = computed(() => {
  let closest = new Date(Object.keys(props.schedule)[0]);
  for (const date in props.schedule) {
    if (new Date(date) < closest) {
      closest = new Date(date);
    }
  }
  return closest;
});

const furthestDate = computed(() => {
  let furthest = new Date(Object.keys(props.schedule)[0]);
  for (const date in props.schedule) {
    if (new Date(date) > furthest) {
      furthest = new Date(date);
    }
  }
  return furthest;
});

const totalDays = computed(() => {
  return (
    (furthestDate.value.getTime() - closestDate.value.getTime()) / 86400000
  );
});
</script>

<template>
  <div class="schedule-visual">
    <div>{{ totalVideosScheduled }}</div>
    <div>{{ totalPlatforms }}</div>
    <div>{{ totalDays }}</div>
  </div>
</template>

<style scoped lang="scss"></style>
