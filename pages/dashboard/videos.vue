<script setup lang="ts">
definePageMeta({
  middleware: ['auth'],
  layout: 'dashboard'
});

const { data: videos } = await useAuthedFetch('/api/users/me/videos')
</script>

<template>
  <div class="container">
    <h1>My Videos</h1>
    <div v-if="videos.length === 0">
      <p>You have no videos yet.</p>
    </div>
    <div v-else>
      <ul>
        <li v-for="video in videos" :key="video.id">
          <NuxtLink >{{ video.title }}</NuxtLink>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped lang="scss">

</style>
