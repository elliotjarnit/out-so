<script setup lang="ts">
const slideRightPaths: string[] = ['/about'];
const slideLeftPaths: string[] = ['/', '/pricing'];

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

function getStarted() {
  navigateTo("/get-started");
}
</script>

<template>
  <div class="features">
    <div class="features-showcase">
      <span class="text-title">Your all in one creator tool-kit.</span>
      <span class="text-small">
        Features that let you focus on the important things — like creating
        content
      </span>
      <button class="get-started-btn light" @click="getStarted">
        Get Started <span>- for free!</span>
      </button>
      <div class="features">
        <div class="feature">
          <img src="~/assets/landing/feature1.png" alt="Feature 1" />
          <div class="text">
            <span class="text-medium">Control at your fingertips.</span>
            <span class="text-medium"
              >We make it easy to pick and choose videos.</span
            >
            <div class="try">
              <div @click="getStarted">
                <span> Try it now </span>
                <IconArrowRight />
              </div>
            </div>
          </div>
        </div>
        <div class="feature reverse">
          <img src="~/assets/landing/feature2.png" alt="Feature 2" />
          <div class="text">
            <span class="text-medium">Schedule it now.</span>
            <span class="text-medium">So you can save videos for later.</span>
            <div class="try">
              <div @click="getStarted">
                <span> Try it now </span>
                <IconArrowRight />
              </div>
            </div>
          </div>
        </div>
        <div class="feature">
          <img src="~/assets/landing/feature3.png" alt="Feature 3" />
          <div class="text">
            <span class="text-medium">All in one.</span>
            <span class="text-medium"
              >Unite all of your accounts in one place..</span
            >
            <div class="try">
              <div @click="getStarted">
                <span> Try it now </span>
                <IconArrowRight />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="more-views">
      <div class="feature">
        <div class="left">
          <span class="title">More uploads.</span>
          <span class="title">More views.</span>
        </div>
        <div class="right">
          <span class="text-small">
            Why create videos, just to post them on one platform? It’s not too
            late.
            <strong
              >Out repurposes your content even after it’s already
              uploaded.</strong
            >
            Don’t wait until you make new content, reupload content that’s
            already done and proven.
          </span>
        </div>
      </div>
      <button class="get-started-btn" @click="getStarted">
        Get Started <span>- for free!</span>
      </button>
      <img
        src="~/assets/landing/reupload-showcase.png"
        alt="Reupload Showcase"
      />
    </div>
    <div class="landing-art">
      <div id="purple" class="rectangle">
        <span id="barcode"> Out makes it easy for creators. </span>
      </div>
      <div id="pink" class="rectangle">
        <div class="rec-content">
          <IconLandingWithout class="svg" />
          <span class="text-medium">Without</span>
          <span class="text-smaller"
            >Waste time manually downloading and uploading hundreds of your
            videos from platform to platform</span
          >
        </div>
      </div>
      <div id="red" class="rectangle">
        <div class="rec-content">
          <span id="with-out" class="text-medium"
            >With
            <img
              id="out-logo"
              src="~/assets/logo/full-light.png"
              alt="Out Logo"
            />
          </span>
          <span class="text-small"
            >It’s as simple as connect, select, and reupload</span
          >
        </div>
      </div>
      <div id="gray" class="rectangle" />
      <div id="green" class="rectangle" />
      <div id="yellow" class="rectangle" />
      <div id="blue" class="rectangle" />
      <IconLandingTwo id="landing-two" />
    </div>
    <div class="landing-footer">
      <span class="text-large">
        Keep creating, with
        <img src="~/assets/logo/small-dark.png" alt="Out Logo" /> the struggle.
      </span>
      <IconLandingThree />
      <button class="get-started-btn" @click="getStarted">
        Get Started <span>- for free!</span>
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.get-started-btn {
  align-items: center;
  background: var(--opposite);
  color: var(--text2);
  border: none;
  padding: 0.9rem 1.2rem;
  font-size: 1rem;
  font-weight: 700;
  border-radius: 10px;
  margin-top: 16px;
  cursor: pointer;

  span {
    color: var(--text2);
    font-size: 1rem;
    font-weight: 400;
  }

  &.light {
    background: var(--background);
    color: var(--opposite);

    span {
      color: var(--opposite);
    }
  }
}

.text-title {
  font-size: 2.2rem;
  font-weight: 700;
  text-align: center;
}

.text-small {
  color: #39393a;
  text-align: center;
  font-family: Inter, sans-serif;
  font-size: 1.2rem;
  font-style: normal;
  font-weight: 300;
  line-height: normal;
}

.text-large {
  font-size: 2.5rem;
  color: #000000;
  text-align: center;
  font-family: Inter, sans-serif;
  font-style: normal;
  font-weight: 600;
  line-height: normal;
}

.text-medium {
  font-size: 2rem;
  color: #000000;
  text-align: center;
  font-family: Inter, sans-serif;
  font-style: normal;
  font-weight: 500;
  line-height: normal;
}

.features-showcase {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  flex-direction: column;
  padding: 200px 0 160px 0;
  width: 100%;
  background-color: var(--opposite);
  color: var(--background) !important;

  .text-small,
  .text-title {
    color: var(--background) !important;
  }

  .features {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    width: 100%;
    padding: 0 240px;
    margin-top: 80px;

    @media screen and (max-width: 1800px) {
      padding: 0 10rem;
    }

    @media screen and (max-width: 1500px) {
      padding: 0 7rem;
    }

    @media screen and (max-width: 1300px) {
      padding: 0 5rem;
    }

    @media screen and (max-width: 1100px) {
      padding: 0 3rem;
    }

    @media screen and (max-width: 768px) {
      padding: 0 1rem;
    }

    @media screen and (max-width: 600px) {
      gap: 10rem;
    }

    .feature {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
      gap: 80px;

      @media screen and (max-width: 1100px) {
        gap: 5rem;
      }

      @media screen and (max-width: 600px) {
        flex-direction: column;
        gap: 2rem;
      }

      img {
        height: 40rem;

        @media screen and (max-width: 1500px) {
          height: 30rem;
        }

        @media screen and (max-width: 1100px) {
          width: 45vw;
          height: auto;
        }

        @media screen and (max-width: 600px) {
          width: 90%;
        }
      }

      .text {
        display: flex;
        justify-content: center;
        align-items: start;
        gap: 0.5rem;
        flex-direction: column;
        flex-grow: 1;

        .text-medium {
          font-size: 1.6rem;
          font-weight: 500;
          @media screen and (max-width: 1100px) {
            font-size: 1.5rem;
          }
        }

        span {
          text-align: left;
          color: var(--background) !important;
        }

        .try {
          width: 100%;

          div {
            cursor: pointer;
            float: right;
            padding: 1rem;

            display: flex;
            justify-content: center;
            align-items: center;
            gap: 0.8rem;
            transition: transform 0.3s;

            &:hover {
              transform: scale(1.05);
            }

            span {
              white-space: nowrap;
              font-size: 1rem;
              text-align: right;
            }

            svg {
              height: 0.5rem;
            }
          }
        }
      }

      &.reverse {
        flex-direction: row-reverse;

        @media screen and (max-width: 600px) {
          flex-direction: column;
        }
      }

      &:not(:first-child) {
        margin-top: -10rem;

        @media screen and (max-width: 1500px) {
          margin-top: -5rem;
        }

        @media screen and (max-width: 1100px) {
          margin-top: 0;
        }
      }
    }
  }
}

.more-views {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 32px;
  flex-direction: column;
  padding: 160px 200px;
  width: 100%;
  background-color: var(--background);
  color: var(--opposite) !important;

  .feature {
    display: flex;
    justify-content: center;
    align-items: start;
    width: 100%;
    gap: 100px;

    .left {
      display: flex;
      flex-direction: column;
      align-items: start;
      justify-content: start;
      font-size: 1.8rem;
      font-weight: 700;
      white-space: nowrap;
      height: 100%;
    }

    .right {
      display: flex;
      flex-direction: column;
      align-items: start;
      justify-content: start;
      height: 100%;
      width: 460px;

      .text-small {
        text-align: left;
        font-size: 0.85rem;
        font-weight: 400;
        line-height: 1.3;
      }
    }
  }

  img {
    width: 80%;
    height: auto;
    max-width: 1000px;
    margin-top: 48px;
  }
}

.landing-art {
  height: 113vw;
  overflow: hidden;
  z-index: 500;
  position: relative;

  @media screen and (max-width: 768px) {
    display: none;
  }

  .rectangle {
    width: 100vw;
    aspect-ratio: 1.5 / 1;
    position: absolute;
    border-radius: 3rem;
    border: 2px solid;
    filter: drop-shadow(2px 3px 3px rgba(0, 0, 0, 0.25));
  }

  .text-smaller {
    font-size: 0.8vw;
  }

  .text-small {
    font-size: 1.5vw;
  }

  .text-large {
    font-size: 2.3vw;
  }

  .text-medium {
    font-size: 1.8vw;
    font-weight: 600;
  }

  #purple {
    background-color: #614efa;
    border-color: #8d7eff;
    aspect-ratio: 2.5 / 1;
    transform: translateX(20vw) rotate(2.5deg) translateY(10%);
    z-index: 9;
    container-type: size;

    #barcode {
      display: inline-block;
      margin: 2.5vw;
      font-family: "Libre Barcode 128 Text", sans-serif;
      font-size: 2vw;
      color: #000000;
    }
  }

  #pink {
    background-color: #f5989c;
    border-color: #f9acaf;
    width: 40vw;
    aspect-ratio: 1 / 1.25;
    transform: translateX(-10vw) translateY(18%) rotate(-5.15deg);
    z-index: 11;
    container-type: size;

    .rec-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.5vw;
      height: 100%;
      width: 30vw;
      margin: 0 0 0 auto;
      padding: 10% 20cqw;

      .svg {
        width: 3cqw;
        height: 3cqw;
      }
    }
  }

  #red {
    background-color: #ec6259;
    border-color: #f4857d;
    width: 75vw;
    aspect-ratio: 1.5 / 1;
    transform: translateX(22vw) translateY(20%);
    z-index: 10;

    .rec-content {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 3vw;
      gap: 1vw;

      span {
        color: black;
        font-weight: 500;
      }

      #with-out {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.8rem;
        font-weight: 600;

        #out-logo {
          width: auto;
          height: 1.4vw;
        }
      }
    }
  }

  #gray {
    background-color: #27272a;
    aspect-ratio: 1/1;
    transform: translateY(20rem);
    background-image: url("~/assets/landing/logo-repeat.png");
    background-position: center top;
    background-size: 2rem;
  }

  #green {
    background-color: #2f9f9c;
    border-color: #34cbc7;
    aspect-ratio: 1.4 / 1;
    transform: translateY(85%) translateX(-30vw) rotate(4deg);
    z-index: 5;
  }

  #yellow {
    background-color: #f9c457;
    border-color: #ffde9a;
    aspect-ratio: 1.5 / 1;
    transform: translateY(71%) translateX(80vw) rotate(-4.3deg);
    z-index: 12;
  }

  #blue {
    background-color: #5a9cf9;
    border-color: #7ab4ff;
    aspect-ratio: 1.5 / 1;
    transform: translateY(120%);
    z-index: 1;
  }

  #landing-two {
    bottom: 7vw;
    width: 100vw;
    height: auto;
    position: absolute;
    z-index: 30;
    pointer-events: none;
  }
}

.landing-footer {
  padding: 15rem;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 5rem;
  flex-direction: column;

  @media screen and (max-width: 1800px) {
    padding: 15rem 10rem;
  }

  @media screen and (max-width: 1100px) {
    padding: 15rem 8rem;
  }

  @media screen and (max-width: 768px) {
    padding: 15rem 5rem;
  }

  @media screen and (max-width: 600px) {
    padding: 15rem 1rem;
  }

  .text-large {
    img {
      height: 2.2rem;
      padding: 0 0.3rem;
    }
  }

  svg {
    width: auto;
    height: 25rem;

    @media screen and (max-width: 1100px) {
      height: 20rem;
    }

    @media screen and (max-width: 768px) {
      height: 15rem;
    }

    @media screen and (max-width: 600px) {
      height: 10rem;
    }
  }

  .button {
    width: 200px;
    height: 50px;
    font-size: 1.2rem;
  }
}
</style>
