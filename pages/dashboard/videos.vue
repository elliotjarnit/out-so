<script setup lang="ts">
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
          <nuxt-link :to="`/api/blobs/test-video.mp4`">{{ video.title }}</nuxt-link>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped lang="scss">

</style>
