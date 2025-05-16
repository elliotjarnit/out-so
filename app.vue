<script setup lang="ts">
useSeoMeta({
  title: "Out: A Content Creator's Best Friend",
  ogTitle: "Out: A Content Creator's Best Friend",
  description:
    "Out seamlessly unifies your social media presence across platforms",
  ogDescription:
    "Out seamlessly unifies your social media presence across platforms",
  ogImage: "https://out.so/out-image.png",
  twitterCard: "summary_large_image",
});

const upgradeModalState = useState<boolean>('upgrade-modal-state', () => false);
</script>

<template>
  <NuxtLoadingIndicator color="#000000" />
  <Head>
    <title>Out</title>
  </Head>
  <div class="page">
    <div id="popup-container"></div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <UpgradeModal v-model="upgradeModalState" />
  </div>
</template>

<style lang="scss">
#popup-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 5000;
  display: flex;
  flex-direction: column;
  justify-content: start;
  align-items: center;
  pointer-events: none;

  .popup {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    justify-content: center;
    background-color: var(--background);
    padding: 20px;
    border-radius: 8px;
    box-shadow: 1px 1px 10px var(--opposite) 40;
    margin-top: 10px;
    min-width: 150px;
    max-width: 450px;
    text-align: center;
    opacity: 0;
    transition: opacity 0.5s ease;
    animation: shakeOnAppear 0.5s ease;

    h3 {
      font-weight: bold;
    }

    p {
      margin: 0;
    }

    &.error {
      background-color: #ffcccc;
      color: #cc0000;
    }

    &.success {
      background-color: #ccffcc;
      color: #006600;
    }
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
  font-family: "Inter", sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  color: var(--text);
}

body,
span,
p,
h1,
h2,
h3,
h4,
h5,
h6,
ul,
ol,
li {
  margin: 0;
  padding: 0;
  font-family: "Inter", sans-serif;
  color: var(--text);
  box-sizing: border-box;
  line-height: inherit;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  list-style-type: none;
}

:root {
  --background: #ffffff;
  --primary: #f1f1f1;
  --secondary: #d9d9d9;
  --border: #d3d3d3;
  --secondary-border: #a0a0a0;
  --mid: #999999;
  --opposite2: #39393a;
  --opposite: #000000;
  --text: #000000;
  --ltext: #a7a7a7;
  --text2: #ffffff;
}

body {
  .light-logo {
    display: block !important;
  }

  .dark-logo {
    display: none !important;
  }
}

.dark-mode body {
  --background: #080808;
  --primary: #0a0a0a;
  --secondary: #131313;
  --border: #2b2b2b;
  --secondary-border: #414141;
  --mid: #4b4b4b;
  --opposite2: #cacaca;
  --opposite: #dbdbdb;
  --text: #ffffff;
  --ltext: #3d3d3d;
  --text2: #000000;
  color-scheme: dark;

  .light-logo {
    display: none !important;
  }

  .dark-logo {
    display: block !important;
  }
}

*,
:after,
:before {
  border-color: var(--border);
  border-style: solid;
  border-width: 0;
  box-sizing: border-box;
}

.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.2s;
}
.slide-left-enter-from {
  opacity: 0;
  transform: translate(60%, 0);
}
.slide-left-leave-to {
  opacity: 0;
  transform: translate(-60%, 0);
}
.slide-right-enter-from {
  opacity: 0;
  transform: translate(-60%, 0);
}
.slide-right-leave-to {
  opacity: 0;
  transform: translate(60%, 0);
}
</style>
