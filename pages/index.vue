<script setup lang="ts">
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const slideRightPaths: string[] = ['/pricing', '/features', '/about'];
const slideLeftPaths: string[] = [];

definePageMeta({
  colorMode: "light",
  pageTransition: {
    name: 'slide-right',
    mode: 'out-in'
  },
  middleware (to, from) {
    if (to.meta.pageTransition && typeof to.meta.pageTransition !== 'boolean') {
      if (slideLeftPaths.includes(from.path)) {
        to.meta.pageTransition.name = 'slide-left'
        from.meta.pageTransition = {
          name: 'slide-left',
          mode: 'out-in'
        }
      } else if (slideRightPaths.includes(from.path)) {
        to.meta.pageTransition.name = 'slide-right'
        from.meta.pageTransition = {
          name: 'slide-right',
          mode: 'out-in'
        }
      } else {
        to.meta.pageTransition = false;
      }
    }
  }
});

const slogan = ref();
const soText = ref();

const creatingButtons = ref<"connect" | "select" | "upload">("connect");
const ballicon = ref<"youtube" | "tiktok" | "instagram" | "twitter" | "normal">(
  "normal",
);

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
  gsap.registerPlugin(ScrollTrigger);

  gsap.to(".slider-ball", {
    scrollTrigger: {
      trigger: "div.group:nth-child(3)",
      start: "top 70%",
      end: "bottom top",
      scrub: 1,
      onUpdate: (self) => {
        if (self.progress > 0.85) {
          ballicon.value = "normal";
        } else if (self.progress > 0.54) {
          ballicon.value = "twitter";
        } else if (self.progress > 0.36) {
          ballicon.value = "instagram";
        } else if (self.progress > 0.23) {
          ballicon.value = "tiktok";
        } else if (self.progress > 0.11) {
          ballicon.value = "youtube";
        } else {
          ballicon.value = "normal";
        }
      },
    },
    y: 600,
  });
});
</script>

<template>
  <div>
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
        <div class="group">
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
              <IconSelectHeader
                v-if="creatingButtons === 'select'"
                class="icon"
              />
              <IconUploadHeader
                v-if="creatingButtons === 'upload'"
                class="icon"
              />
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
              Finalize and post your scheduled videos. Out will automatically
              upload them at their specified times.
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
      </div>
    </section>
    <section class="videos">
      <div class="slider">
        <div class="thumbnails">
          <img v-motion :initial="{ y: -50, opacity: 0 }" :visible-once="{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: '100' } }" :delay="250" :duration="500" id="vid1" src="~/assets/landing/Vid1.png" alt="" />
          <img v-motion :initial="{ y: -50, opacity: 0 }" :visible-once="{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: '100' } }" :delay="250" :duration="500" id="vid2" src="~/assets/landing/Vid2.png" alt="" />
          <img v-motion :initial="{ y: -50, opacity: 0 }" :visible-once="{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: '100' } }" :delay="250" :duration="500" id="vid3" src="~/assets/landing/Vid3.png" alt="" />
          <img v-motion :initial="{ y: -50, opacity: 0 }" :visible-once="{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: '100' } }" :delay="250" :duration="500" id="vid4" src="~/assets/landing/Vid4.png" alt="" />
          <img v-motion :initial="{ y: -50, opacity: 0 }" :visible-once="{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: '100' } }" :delay="250" :duration="500" id="vid5" src="~/assets/landing/Vid5.png" alt="" />
          <img v-motion :initial="{ y: -50, opacity: 0 }" :visible-once="{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: '100' } }" :delay="250" :duration="500" id="vid6" src="~/assets/landing/Vid6.png" alt="" />
          <img v-motion :initial="{ y: -50, opacity: 0 }" :visible-once="{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: '100' } }" :delay="250" :duration="500" id="vid7" src="~/assets/landing/Vid7.png" alt="" />
          <img v-motion :initial="{ y: -50, opacity: 0 }" :visible-once="{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: '100' } }" :delay="250" :duration="500" id="vid8" src="~/assets/landing/Vid8.png" alt="" />
          <img v-motion :initial="{ y: -50, opacity: 0 }" :visible-once="{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: '100' } }" :delay="250" :duration="500" id="vid9" src="~/assets/landing/Vid9.png" alt="" />
          <img v-motion :initial="{ y: -50, opacity: 0 }" :visible-once="{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: '100' } }" :delay="250" :duration="500" id="vid10" src="~/assets/landing/Vid10.png" alt="" />
        </div>
        <div class="title">
          <span>A place for all creators.</span>
        </div>
        <div class="group">
          <div class="bar">
            <div class="slider-ball">
              <IconYoutubeBall v-if="ballicon === 'youtube'" class="icon" />
              <IconTiktokBall v-if="ballicon === 'tiktok'" class="icon" />
              <IconInstagramBall v-if="ballicon === 'instagram'" class="icon" />
              <IconTwitterBall v-if="ballicon === 'twitter'" class="icon" />
              <IconOutBall v-if="ballicon === 'normal'" class="icon" />
            </div>
          </div>
          <ul class="list">
            <li>
              <span>Integrates with your favorite platforms:</span>
            </li>
            <li>
              <span>YouTube</span>
            </li>
            <li>
              <span>TikTok</span>
            </li>
            <li>
              <span>Instagram (Coming Soon)</span>
            </li>
            <li>
              <span>Twitter (Coming Soon)</span>
            </li>
            <li>
              <span>& more!</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
    <section class="trusted">
      <img class="logo" src="~/assets/logo/small-dark.png" />
      <div class="hook">
        <h1 class="text">Trusted by <IconYou />.</h1>
        <img class="creators" src="~/assets/landing/creators.png" alt="" />
        <h1 class="text">Built for <IconYou />.</h1>
        <div class="action">
          <button @click="$router.push('/get-started')">
            Get Started <span>- for free!</span>
          </button>
        </div>
        <div class="select">
          <img
            src="~/assets/landing/footer-leftselectimage.png"
            alt=""
            class="left"
          />
          <img
            src="~/assets/landing/footer-rightselectimage.png"
            alt=""
            class="right"
          />
          <img
            src="~/assets/landing/footer-selectimage.png"
            alt=""
            class="middle"
          />
        </div>
      </div>
    </section>
  </div>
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
    z-index: 100;

    button {
      cursor: pointer;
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
    margin-bottom: -12rem;
    margin-top: -5rem;

    video {
      border-radius: 1.2rem;
      border: solid 2px var(--secondary);
      scale: .75;
      transform: translateY(3rem);
    }
  }
}

.creating {
  background-color: #f24b41;
  position: relative;
  width: 100%;
  z-index: 1;
  padding-top: 10rem;
  padding-bottom: 11.6rem;
  display: flex;

  .container {
    margin-left: auto;
    margin-right: auto;
    max-width: fit-content;
    display: flex;
    flex-wrap: row;

    .group {
      padding-right: 50rem;
      padding-left: 4rem;
    }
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
    padding-left: 55rem;
    z-index: -1;
  }
}

.videos {
  position: relative;
  display: flex;

  .slider {
    display: flex;
    flex-direction: column;
    margin-left: auto;
    margin-right: auto;
    padding-top: 16rem;
    padding-bottom: 22rem;

    .thumbnails {
      display: flex;
      flex-direction: column;
      position: absolute;

      img {
        position: absolute;
        width: fit-content;
        filter: blur(1px);
      }

      #vid1 {
        translate: -33rem -18rem;
        z-index: 3;
      }

      #vid2 {
        translate: 33rem -20rem;
        z-index: 3;
      }

      #vid3 {
        translate: 8rem 1rem;
        z-index: 4;
      }

      #vid4 {
        translate: -43rem 9rem;
        z-index: 4;
      }

      #vid5 {
        translate: 39rem 17rem;
        z-index: 3;
      }

      #vid6 {
        translate: -35.5rem 20rem;
        z-index: 3;
      }

      #vid7 {
        translate: 12rem 34rem;
        z-index: 2;
      }

      #vid8 {
        translate: 49rem 50rem;
        z-index: 3;
      }

      #vid9 {
        translate: 8rem 59rem;
        z-index: 1;
      }

      #vid10 {
        translate: -30rem 54rem;
        z-index: 1;
      }
    }

    .title {
      background-color: var(--opposite);
      padding: 1.2rem 3rem;
      border-radius: 0.8rem;
      width: fit-content;
      z-index: 5;

      span {
        color: var(--text2);
        font-size: 4.5rem;
        font-weight: 700;
      }
    }

    .group {
      display: flex;
      flex-direction: row;
      gap: 1rem;
      padding-top: 1.5rem;
      z-index: 5;
    }

    .bar {
      height: 100%;
      width: 1.5rem;
      background-color: transparent;
      border: 3px solid var(--opposite);
      border-radius: 0.6rem;
      margin-left: 2rem;
      margin-right: 2rem;

      .slider-ball {
        width: 5rem;
        height: 5rem;
        transform: translateX(-1.95rem) translateY(-0.5rem);
        background-color: var(--opposite);
        border-radius: 50%;
        z-index: 5;

        .icon {
          width: 2.5rem;
          height: 2.5rem;
          transform: translateX(1.25rem) translateY(1.25rem);
        }
      }
    }

    .list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      align-items: start;

      li {
        background-color: var(--opposite);
        padding: 1.5rem 2.5rem;
        border-radius: 0.8rem;
        width: fit-content;

        span {
          color: var(--text2);
          font-size: 2.3rem;
          font-weight: 600;
        }
      }
    }
  }
}

.trusted {
  position: relative;
  display: flex;
  flex-direction: column;
  padding-top: 10rem;

  .logo {
    height: 2rem;
    width: 2rem;
    margin-left: auto;
    margin-right: auto;
  }

  .hook {
    display: flex;
    flex-direction: column;
    margin-left: auto;
    margin-right: auto;
    padding-top: 2rem;

    .text {
      display: flex;
      flex-direction: row;
      margin-left: auto;
      margin-right: auto;
      position: relative;
      align-items: end;
      font-size: 6rem;
      font-weight: 900;

      svg {
        width: 11.5rem;
        padding-bottom: 3px;
        padding-left: 12px;
      }
    }

    .creators {
      padding-top: 1.5rem;
      padding-bottom: 1.5rem;
      width: 50%;
      height: auto;
      margin-left: auto;
      margin-right: auto;
    }

    .select {
      margin-left: auto;
      margin-right: auto;
      position: relative;

      .left {
        width: fit-content;
        position: absolute;
        transform: translateY(-22rem) translateX(-34rem);
      }

      .right {
        width: fit-content;
        position: absolute;
        transform: translateY(-22rem) translateX(23rem);
      }

      .middle {
        width: fit-content;
        transform: translateY(5rem);
      }
    }

    .action {
      margin-left: auto;
      margin-right: auto;
      margin-top: 2rem;

      button {
        cursor: pointer;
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
  }
}
</style>
