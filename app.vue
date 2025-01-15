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
    <div id="popup-container">
    </div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<style lang="scss">
#popup-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  justify-content: start;
  align-items: center;
  pointer-events: none;

  .popup {
    background-color: var(--main);
    padding: 20px;
    border-radius: 8px;
    box-shadow: 1px 1px 10px var(--opposite)40;
    margin-top: 10px;
    min-width: 150px;
    max-width: 450px;
    text-align: center;
    opacity: 0;
    transition: opacity 0.5s ease;
    animation: shakeOnAppear 0.5s ease;
  }
}

@keyframes shakeOnAppear {
  0% {
    transform: rotate(0deg);
  }
  25% {
    transform: rotate(5deg);
  }
  50% {
    transform: rotate(-5deg);
  }
  75% {
    transform: rotate(3deg);
  }
  100% {
    transform: rotate(0deg);
  }
}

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
  color: var(--opposite);
  box-sizing: border-box;
  line-height: inherit;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

:root {
  --main: #ffffff;
  --main2: #f7f7f7;
  --main3: #D9D9D9;
  --main4: #a0a0a0;
  --mid: #616161;
  --opposite3: #4b4b4b;
  --opposite2: #39393A;
  --opposite: #000000;
}

*,
:after,
:before {
  border-color: var(--main3);
  border-style: solid;
  border-width: 0;
  box-sizing: border-box;
}
</style>
