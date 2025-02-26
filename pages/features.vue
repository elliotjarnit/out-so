<script setup lang="ts">
definePageMeta({
  colorMode: "light",
});

function getStarted() {
  navigateTo("/login");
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
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.text-title {
  font-size: 2.2rem;
  font-weight: 700;
  text-align: center;
}

.text-small {
  color: #39393a;
  text-align: center;
  font-family: Inter, sans-serif;
  font-size: 1.4rem;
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
</style>
