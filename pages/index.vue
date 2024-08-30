<script setup lang="ts">
const slogan = ref();
const soText = ref();

const arrowWidth = computed(() => {
  if (!slogan.value) {
    return '0px';
  }
  return ((slogan?.value?.offsetWidth ?? 0) - 60) + 'px';
});

const underlineWidth = computed(() => {
  if (!soText.value) {
    return '0px';
  }
  return ((soText?.value?.offsetWidth ?? 0) - 5) + 'px';
});

async function logout() {
  await $fetch('/api/auth/logout', {
    method: 'POST',
  });
}

const triggerError = () => {
  throw new Error("Nuxt Button Error");
};

</script>

<template>
  <div class="landing">
    <div class="slogan" ref="slogan">
      <span class="slogan-text">
        Get content&nbsp;<span class="gradient-text">out</span>.
      </span>
      <IconLandingPageArrow id="arrow" />
      <span class="slogan-text">
        <span id="underlined-text" ref="soText">
          s
          <IconLogoSmallColor id="out-logo-small-color" :filled="false" />
          <IconSquiggleUnderline id="underline-squiggle" />
        </span>
         &nbsp;you don't have to&nbsp;
        <div id="triple-overlap-text">
          <span>worry</span>
          <span>worry</span>
          <span>worry</span>
        </div>
      </span>
    </div>
    <div class="sub-slogan">
      <span class="sub-slogan-text">
        Out seamlessly unifies your social media presence across platforms.
      </span>
    </div>
    <UIButton
      color="dark"
      @click="triggerError"
    >
      Get Started
    </UIButton>
  </div>
</template>

<style scoped lang="scss">
.landing {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 3rem;
  flex-direction: column;
  height: 100%;
  .slogan {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 5px;
    flex-direction: column;

    .slogan-text {
      color: #000;
      text-align: center;
      font-family: Inter, sans-serif;
      font-size: 70px;
      font-style: normal;
      font-weight: 700;
      line-height: normal;

      // Inline
      display: flex;
      justify-content: center;
      align-items: center;

      @media screen and (max-width: 768px) {
        font-size: 50px;
      }
    }

    .gradient-text {
      background: url('@/assets/out-gradient.png') lightgray 50% / cover no-repeat;
      //mix-blend-mode: lighten;
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      -moz-transition: all .5s;
      -webkit-transition: all .5s;
      transition: all .5s;

      &:hover {
        transform: scale(1.1);
      }
    }

    #arrow {
      width: v-bind(arrowWidth);
      position: absolute;
    }

    #underlined-text {
      // Inline
      display: flex;
      justify-content: center;
      align-items: center;

      #underline-squiggle {
        position: absolute;
        width: v-bind(underlineWidth);
        transform: translateY(50px);
      }
    }

    #out-logo-small-color {
      width: 50px;
      height: 50px;
      margin-top: 10px;
      transition: transform 0.5s;

      &:hover {
        transform: rotate(720deg);
      }
    }

    #triple-overlap-text {
      display: grid;

      span {
        grid-column: 1;
        grid-row: 1;
        transition: transform 0.5s;
      }

      span:nth-child(1) {
        color: #00F2EA;
        z-index: 1;
        transform: translate(-3px, -3px);
      }

      span:nth-child(2) {
        color: #000;
        z-index: 3;
      }

      span:nth-child(3) {
        color: #FF0050;
        z-index: 2;
        transform: translate(3px, 3px);
      }

      &:hover {
        span:nth-child(1) {
          transform: translate(-6px, -6px);
        }

        span:nth-child(3) {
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
    flex-direction: column;

    .sub-slogan-text {
      color: #39393A;
      text-align: center;
      font-family: Inter,sans-serif;
      font-size: 24px;
      font-style: normal;
      font-weight: 300;
      line-height: normal;
    }
  }
}
</style>
