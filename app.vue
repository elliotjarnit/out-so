<script setup lang="ts">
useSeoMeta({
  title: "Out: A Content Creator's Best Friend",
  ogTitle: "Out: A Content Creator's Best Friend",
  description:
    "Out seamlessly unifies your social media presence across platforms. Join the Waitlist now!",
  ogDescription:
    "Out seamlessly unifies your social media presence across platforms. Join the Waitlist now!",
  ogImage: "https://out.so/out-image.png",
  twitterCard: "summary_large_image",
});
</script>

<template>
  <Head>
    <title>Out</title>
  </Head>
  <div class="page">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<style lang="scss">
.page {
  display: flex;
  gap: 0;
  margin: 0;
  width: 100%;
}

body,
p,
h1,
h2,
h3,
h4,
h5,
h6 {
  margin: 0;
  font-family: "Inter", sans-serif;
  background-color: #fff;
  color: #000000;
  box-sizing: border-box;
  line-height: inherit;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

*,
:after,
:before {
  border-color: rgb(229 231 235 /1);
  border-style: solid;
  border-width: 0;
  box-sizing: border-box;
}
</style>
