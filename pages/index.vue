<script setup lang="ts">
const colorMode = useColorMode();

definePageMeta({
  colorMode: "light",
});

const slogan = ref();
const soText = ref();

const creatingButtons = ref<"connect" | "select" | "upload">("upload");

const arrowWidth = ref("0px");
const underlineWidth = ref("0px");

function observeWidthSloganText() {
  const resizeObserver = new ResizeObserver(function () {
    let offset = 60;

    if (window.innerWidth <= 910) {
      offset = 40;
    }

    if (window.innerWidth <= 768) {
      offset = 35;
    }

    if (window.innerWidth <= 520) {
      offset = 25;
    }

    arrowWidth.value = (slogan?.value?.offsetWidth ?? 0) - offset + "px";
  });

  resizeObserver.observe(slogan?.value);
}

function observeWidthSoText() {
  const resizeObserver = new ResizeObserver(function () {
    underlineWidth.value = (soText?.value?.offsetWidth ?? 0) - 5 + "px";
  });

  resizeObserver.observe(soText?.value);
}

onMounted(() => {
  observeWidthSloganText();
  observeWidthSoText();
});
</script>

<template>
  <section class="landing">
    <div class="slogan">
      <span class="slogan-text">
        Get content&nbsp;<span class="gradient-text">out</span>.
      </span>
      <IconLandingPageArrow class="arrow" />
      <span ref="slogan" class="slogan-text">
        <span ref="soText" class="underlined-text">
          s<IconLogoSmallColor class="out-logo-small-color" :filled="false" />
          <IconLandingSquiggleUnderline class="underline-squiggle" />
        </span>
        you don't have to
        <span class="triple-overlap-text">
          <span>worry</span>
          <span>worry</span>
          <span>worry</span>
        </span>
      </span>
    </div>
    <div class="sub-slogan">
      <span class="text-small">
        Out seamlessly unifies your social media presence across platforms.
      </span>
    </div>
    <div class="action">
      <button @click="$router.push('/get-started')">
        Get Started <span>- for free!</span>
      </button>
    </div>
    <div class="video">
      <video
        src="~/assets/landing/video.mp4"
        autoplay
        loop
        muted
        playsinline
      ></video>
    </div>
  </section>
  <section class="creating">
    <div class="container">
      <div class="quote">
        <p class="left">It's called,</p>
        <IconCreating class="quote-text" />
        <p class="right">leave the rest to us.</p>
      </div>
      <div class="buttons">
        <button
          :class="{ active: creatingButtons === 'connect' }"
          @click="creatingButtons = 'connect'"
        >
          <IconConnect v-if="creatingButtons === 'connect'" class="icon" />
          Connect
        </button>
        <button
          :class="{ active: creatingButtons === 'select' }"
          @click="creatingButtons = 'select'"
        >
          <IconSelect v-if="creatingButtons === 'select'" class="icon" />
          Select
        </button>
        <button
          :class="{ active: creatingButtons === 'upload' }"
          @click="creatingButtons = 'upload'"
        >
          <IconUpload v-if="creatingButtons === 'upload'" class="icon" />
          Upload
        </button>
      </div>
      <div class="divider"></div>
      <div class="description">
        <h1>
          <IconConnectHeader
            v-if="creatingButtons === 'connect'"
            class="icon"
          />
          <IconSelectHeader v-if="creatingButtons === 'select'" class="icon" />
          <IconUploadHeader v-if="creatingButtons === 'upload'" class="icon" />
          <span v-if="creatingButtons === 'connect'"
            >Connect multiple channels</span
          >
          <span v-if="creatingButtons === 'select'">Select and schedule</span>
          <span v-if="creatingButtons === 'upload'">Upload to the world</span>
        </h1>
        <p v-if="creatingButtons === 'connect'">
          Select social media accounts to link with Out, then import videos to
          reupload on other platforms.
        </p>
        <p v-if="creatingButtons === 'select'">
          Choose videos to schedule and reupload onto your connected
          social-media accounts.
        </p>
        <p v-if="creatingButtons === 'upload'">
          Finalize and post your scheduled videos. Out will automatically upload
          them at their specified times.
        </p>
      </div>
    </div>
    <img
      v-if="creatingButtons === 'connect'"
      class="display-image"
      src="~/assets/landing/connectimage.png"
    />
    <img
      v-if="creatingButtons === 'select'"
      class="display-image"
      src="~/assets/landing/selectimage.png"
    />
    <img
      v-if="creatingButtons === 'upload'"
      class="display-image"
      src="~/assets/landing/uploadimage.png"
    />
  </section>
</template>

<style scoped lang="scss">
.landing {
  display: flex;
  position: relative;
  margin-top: 25vh;
  align-items: center;
  flex-direction: column;

  .slogan {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 5px;
    flex-direction: column;

    .slogan-text {
      color: var(--text);
      text-align: center;
      font-family: Inter, sans-serif;
      font-size: 70px;
      font-style: normal;
      font-weight: 700;
      line-height: normal;
      word-wrap: normal;
      white-space: normal;
      flex-wrap: wrap;
    }

    .gradient-text {
      background: url("@/assets/landing/out-gradient.png") lightgray 50% / cover
        no-repeat;
      //mix-blend-mode: lighten;
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      -moz-transition: all 0.5s;
      -webkit-transition: all 0.5s;
      transition: all 0.5s;
      display: inline-block;

      &:hover {
        transform: scale(1.1) !important;
      }
    }

    .arrow {
      width: v-bind(arrowWidth);
      position: absolute;

      @media screen and (max-width: 520px) {
        display: none;
      }
    }

    .underlined-text {
      display: inline-block;
      position: relative;

      .underline-squiggle {
        position: absolute;
        width: v-bind(underlineWidth);
        left: 0;
        bottom: calc(-0.5rem - 8px);
      }

      .out-logo-small-color {
        display: inline-block;
        width: 45px;
        height: 45px;
        transition: transform 0.5s;

        &:hover {
          transform: rotate(720deg);
        }
      }
    }

    .triple-overlap-text {
      display: inline-block;
      position: relative;

      span {
        transition: transform 0.5s;
      }

      span:nth-child(1) {
        color: #00f2ea;
        z-index: 1;
        transform: translate(-3px, -3px);
        position: absolute;
      }

      span:nth-child(2) {
        color: #ff0050;
        z-index: 2;
        transform: translate(3px, 3px);
        position: absolute;
      }

      span:nth-child(3) {
        color: var(--text);
        z-index: 3;
        position: relative;
      }

      &:hover {
        span:nth-child(1) {
          transform: translate(-6px, -6px);
        }

        span:nth-child(2) {
          transform: translate(6px, 6px);
        }
      }
    }
  }

  .sub-slogan {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 5px;
    font-weight: 200;
    font-size: 1.7rem;
    flex-direction: column;
    margin-top: 2.5rem;
  }

  .action {
    margin-top: 4.5rem;

    button {
      align-items: center;
      background: var(--opposite);
      color: var(--text2);
      border: none;
      padding: 0.9rem 1.2rem;
      font-size: 1rem;
      font-weight: 700;
      border-radius: 10px;

      span {
        color: var(--text2);
        font-size: 1rem;
        font-weight: 400;
      }
    }
  }

  .video {
    margin-top: 3rem;

    video {
      border-radius: 1.2rem;
      border: solid 2px var(--secondary);
      height: 115%;
    }
  }
}

.creating {
  background-color: #f24b41;
  position: relative;
  display: flex;
  flex-direction: row;
  width: 100%;
  z-index: 1;
  padding-top: 10rem;
  padding-left: 15rem;
  padding-bottom: 15rem;

  .container {
    width: fit-content;
  }

  .quote {
    margin-right: 2rem;

    p {
      color: var(--text2);
      font-size: 2.5rem;
      font-weight: 700;

      &.left {
        text-align: left;
      }

      &.right {
        text-align: right;
      }
    }

    .quote-text {
      height: 8rem;
    }
  }

  .buttons {
    margin-top: 4rem;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    gap: 1rem;

    button {
      width: 12rem;
      height: 3.5rem;
      border-radius: 2rem;
      border: white 1px solid;
      background-color: transparent;
      color: var(--text2);
      font-size: 1.15rem;
      font-weight: 600;
      align-items: center;
      display: flex;
      justify-content: center;
      gap: 0.5rem;
      cursor: pointer;

      &:hover {
        background-color: var(--background);
        color: #f24b41;
        transition:
          background-color 0.2s ease,
          color 0.2s ease;
      }

      &.active {
        background-color: var(--background);
        color: #f24b41;

        .icon {
          height: 1.5rem;
        }
      }
    }
  }

  .divider {
    margin-top: 2rem;
    width: 100%;
    height: 1.75px;
    background-color: var(--text2);
  }

  .description {
    margin-top: 1.25rem;
    margin-left: 0.1rem;
    margin-right: 0.1rem;

    h1 {
      align-items: center;
      display: flex;
      gap: 0.5rem;

      .icon {
        height: 2rem;
      }

      span {
        color: var(--text2);
        font-size: 1.6rem;
        font-weight: 600;
      }
    }

    p {
      margin-top: 0.75rem;
      max-width: 600px;
      line-height: 2.5rem;
      color: var(--text2);
      font-size: 1.5rem;
      font-weight: 400;
    }
  }

  .display-image {
    position: absolute;
    right: 0;
    bottom: 0;
    object-fit: cover;
  }
}
</style>
