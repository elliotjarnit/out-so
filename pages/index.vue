<script setup lang="ts">
import SmallColorLogo from '~/assets/logo/small-color.svg';
import LandingPageArrow from '~/assets/landing-page-arrow.svg';
import SquiggleUnderline from '~/assets/squiggle-underline.svg';

definePageMeta({
  colorMode: 'light',
})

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

const user = useSupabaseUser();
const supabase = useSupabaseClient();

async function logout() {
  await supabase.auth.signOut();
}
</script>

<template>
  <div class="main">
    <div class="landing">
      <div class="slogan" ref="slogan">
        <span class="slogan-text">
          Get content&nbsp;<span class="gradient-text">out</span>.
        </span>
        <LandingPageArrow id="arrow" />
        <span class="slogan-text">
          <span id="underlined-text" ref="soText">
            s
            <SmallColorLogo id="out-logo-small-color" :filled="false" />
            <SquiggleUnderline id="underline-squiggle" />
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
      <UButton color="black" size="xl">
        Get Started
      </UButton>
    </div>
  </div>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  gap: 1rem;
  flex-direction: column;
}

.landing {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 3rem;
  flex-direction: column;
  height: 100vh;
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
    }

    .gradient-text {
      background: url('~/assets/out-gradient.png') lightgray 50% / cover no-repeat;
      mix-blend-mode: lighten;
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
