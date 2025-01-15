<script setup lang="ts">

definePageMeta({
  colorMode: 'dark'
})

const colorMode = useColorMode()

// const slogan = ref();
// const soText = ref();

// const arrowWidth = ref("0px");
// const underlineWidth = ref("0px");

// function observeWidthSloganText() {
//   const resizeObserver = new ResizeObserver(function () {
//     let offset = 60;

//     if (window.innerWidth <= 910) {
//       offset = 40;
//     }

//     if (window.innerWidth <= 768) {
//       offset = 35;
//     }

//     if (window.innerWidth <= 520) {
//       offset = 25;
//     }

//     arrowWidth.value = (slogan?.value?.offsetWidth ?? 0) - offset + "px";
//   });

//   resizeObserver.observe(slogan?.value);
// }

// function observeWidthSoText() {
//   const resizeObserver = new ResizeObserver(function () {
//     underlineWidth.value = (soText?.value?.offsetWidth ?? 0) - 5 + "px";
//   });

//   resizeObserver.observe(soText?.value);
// }

// onMounted(() => {
//   observeWidthSloganText();
//   observeWidthSoText();
// });
</script>

<template>
  <div id="main">
    <h1 class="title">Homepage being remade</h1>
    <!-- <div id="landing">
      <div id="slogan">
        <span class="slogan-text">
          Get content&nbsp;<span class="gradient-text">out</span>.
        </span>
        <IconLandingPageArrow id="arrow" />
        <span ref="slogan" class="slogan-text">
          <span id="underlined-text" ref="soText">
            s<IconLogoSmallColor id="out-logo-small-color" :filled="false" />
            <IconLandingSquiggleUnderline id="underline-squiggle" />
          </span>
          you don't have to
          <span id="triple-overlap-text">
            <span>worry</span>
            <span>worry</span>
            <span>worry</span>
          </span>
        </span>
      </div>
      <div id="sub-slogan">
        <span class="text-small">
          Out seamlessly unifies your social media presence across platforms.
        </span>
      </div>
      <div id="action">
        <UIButton color="dark" size="large" @click="navigateTo('/get-started')">
          Get Started
        </UIButton>
      </div>
      <div id="video">
        <video
          autoplay
          loop
          muted
          playsinline
          disablePictureInPicture
          src="~/assets/landing/video.mp4"
        />
      </div>
    </div>
    <div id="art1">
      <span class="text-large">A creator’s one-stop-shop.</span>
      <span class="text-small"
        >Out integrates with all of your favorite social-media platforms</span
      >
      <IconLandingOne class="svg" />
    </div>
    <div id="art2">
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
    <div id="features-showcase">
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
              <div @click="navigateTo('/get-started')">
                <span> Try it now </span>
                <IconArrowRight v-if="colorMode.value === 'light'"/>
                <IconArrowRightDark v-else />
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
              <div @click="navigateTo('/get-started')">
                <span> Try it now </span>
                <IconArrowRight v-if="colorMode.value === 'light'"/>
                <IconArrowRightDark v-else />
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
              <div @click="navigateTo('/get-started')">
                <span> Try it now </span>
                <IconArrowRight v-if="colorMode.value === 'light'"/>
                <IconArrowRightDark v-else />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div id="landing-footer">
      <span class="text-large">
        Keep creating, with
        <img v-if="colorMode.value === 'light'" src="~/assets/logo/small-dark.png" alt="Out Logo" />
        <img v-else src="~/assets/logo/small-light.png" alt="Out Logo" />
        the struggle.
      </span>
      <IconLandingThree />
      <UIButton color="dark" size="large" @click="navigateTo('/get-started')">
        Get Started
      </UIButton>
    </div> -->
  </div>
</template>

<style scoped lang="scss">

.title {
  font-size: 2rem;
  font-weight: 600;
  justify-content: center;
  display: flex;
  margin-top: 10rem;
}

// .v-enter-active,
// .v-leave-active {
//   transition: opacity 0.5s ease;
// }

// .v-enter-from,
// .v-leave-to {
//   opacity: 0;
// }

// @mixin background-image-spaced($width, $height, $margin-right, $image) {
//   background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="#{$width + $margin-right}" height="#{$height}"><image width="#{$width}" height="#{$height}" xlink:href="data:image/png;base64,#{$image}" /></svg>');
// }

// #landing {
//   display: flex;
//   justify-content: center;
//   align-items: center;
//   gap: 3rem;
//   flex-direction: column;
//   min-height: 120vh;

//   @media screen and (max-width: 768px) {
//     min-height: calc(100vh + calc(90vw * 0.5625));
//   }

//   #slogan {
//     display: flex;
//     justify-content: center;
//     align-items: center;
//     gap: 5px;
//     flex-direction: column;

//     .slogan-text {
//       color: var(--text);
//       text-align: center;
//       font-family: Inter, sans-serif;
//       font-size: 70px;
//       font-style: normal;
//       font-weight: 700;
//       line-height: normal;
//       word-wrap: normal;
//       white-space: normal;
//       flex-wrap: wrap;

//       @media screen and (max-width: 910px) {
//         font-size: 50px;
//       }

//       @media screen and (max-width: 768px) {
//         font-size: 40px;
//       }
//     }

//     .gradient-text {
//       background: url("@/assets/landing/out-gradient.png") lightgray 50% / cover
//         no-repeat;
//       //mix-blend-mode: lighten;
//       -webkit-background-clip: text;
//       background-clip: text;
//       color: transparent;
//       -moz-transition: all 0.5s;
//       -webkit-transition: all 0.5s;
//       transition: all 0.5s;
//       display: inline-block;

//       &:hover {
//         transform: scale(1.1) !important;
//       }
//     }

//     #arrow {
//       width: v-bind(arrowWidth);
//       position: absolute;

//       @media screen and (max-width: 520px) {
//         display: none;
//       }
//     }

//     #underlined-text {
//       display: inline-block;
//       position: relative;

//       #underline-squiggle {
//         position: absolute;
//         width: v-bind(underlineWidth);
//         left: 0;
//         bottom: calc(-0.5rem - 8px);

//         @media screen and (max-width: 910px) {
//           bottom: calc(-0.5rem - 5px);
//         }

//         @media screen and (max-width: 768px) {
//           bottom: calc(-0.5rem - 1px);
//         }

//         @media screen and (max-width: 520px) {
//           display: none;
//         }
//       }

//       #out-logo-small-color {
//         display: inline-block;
//         width: 45px;
//         height: 45px;
//         transition: transform 0.5s;

//         &:hover {
//           transform: rotate(720deg);
//         }

//         @media screen and (max-width: 910px) {
//           width: 30px;
//           height: 30px;
//         }

//         @media screen and (max-width: 768px) {
//           width: 25px;
//           height: 25px;
//         }
//       }
//     }

//     #triple-overlap-text {
//       display: inline-block;
//       position: relative;

//       span {
//         transition: transform 0.5s;
//       }

//       span:nth-child(1) {
//         color: #00f2ea;
//         z-index: 1;
//         transform: translate(-3px, -3px);
//         position: absolute;
//       }

//       span:nth-child(2) {
//         color: #ff0050;
//         z-index: 2;
//         transform: translate(3px, 3px);
//         position: absolute;
//       }

//       span:nth-child(3) {
//         color: var(--text);
//         z-index: 3;
//         position: relative;
//       }

//       &:hover {
//         span:nth-child(1) {
//           transform: translate(-6px, -6px);
//         }

//         span:nth-child(2) {
//           transform: translate(6px, 6px);
//         }
//       }
//     }
//   }

//   #sub-slogan {
//     display: flex;
//     justify-content: center;
//     align-items: center;
//     gap: 5px;
//     flex-direction: column;
//   }

//   #action {
//     position: relative;
//     display: flex;
//     justify-content: center;
//     align-items: center;
//     width: 100%;
//   }

//   #video {
//     width: 533px;
//     height: 300px;
//     margin-top: 1rem;
//     position: relative;
//     overflow: hidden;
//     display: flex;
//     justify-content: center;
//     align-items: center;
//     border-radius: 1rem;
//     box-shadow: 0px 4px 4px var(--opposite)40;

//     @media screen and (max-width: 768px) {
//       width: 90vw;
//       height: calc(90vw * 0.5625);
//     }

//     video {
//       width: 100%;
//       height: 100%;
//       object-fit: cover;
//       position: absolute;
//       top: 0;
//       left: 0;
//       z-index: -1;
//     }
//   }
// }

// .text-smaller {
//   color: var(--opposite2);
//   text-align: center;
//   font-family: Inter, sans-serif;
//   font-size: 1.2rem;
//   font-style: normal;
//   font-weight: 300;
//   line-height: normal;
// }

// .text-small {
//   color: var(--opposite2);
//   text-align: center;
//   font-family: Inter, sans-serif;
//   font-size: 1.4rem;
//   font-style: normal;
//   font-weight: 300;
//   line-height: normal;
// }

// .text-large {
//   font-size: 2.5rem;
//   color: var(--text);
//   text-align: center;
//   font-family: Inter, sans-serif;
//   font-style: normal;
//   font-weight: 600;
//   line-height: normal;
// }

// .text-medium {
//   font-size: 2rem;
//   color: var(--text);
//   text-align: center;
//   font-family: Inter, sans-serif;
//   font-style: normal;
//   font-weight: 500;
//   line-height: normal;
// }

// #art1 {
//   display: flex;
//   justify-content: center;
//   align-items: center;
//   gap: 1rem;
//   flex-direction: column;

//   .svg {
//     width: auto;
//     height: 18rem;

//     @media screen and (max-width: 880px) {
//       width: 90vw;
//     }
//   }
// }

// #art2 {
//   margin-top: 15rem;
//   height: 113vw;
//   overflow: hidden;
//   z-index: 500;
//   position: relative;

//   @media screen and (max-width: 768px) {
//     display: none;
//   }

//   .rectangle {
//     width: 100vw;
//     aspect-ratio: 1.5 / 1;
//     position: absolute;
//     border-radius: 3rem;
//     border: 2px solid;
//     filter: drop-shadow(2px 3px 3px var(--opposite)40);
//   }

//   .text-smaller {
//     font-size: 0.8vw;
//   }

//   .text-small {
//     font-size: 1.5vw;
//   }

//   .text-large {
//     font-size: 2.3vw;
//   }

//   .text-medium {
//     font-size: 1.8vw;
//     font-weight: 600;
//   }

//   #purple {
//     background-color: #614efa;
//     border-color: #8d7eff;
//     aspect-ratio: 2.5 / 1;
//     transform: translateX(20vw) rotate(2.5deg) translateY(10%);
//     z-index: 9;
//     container-type: size;

//     #barcode {
//       display: inline-block;
//       margin: 2.5vw;
//       font-family: "Libre Barcode 128 Text", sans-serif;
//       font-size: 2vw;
//       color: var(--text);
//     }
//   }

//   #pink {
//     background-color: #f5989c;
//     border-color: #f9acaf;
//     width: 40vw;
//     aspect-ratio: 1 / 1.25;
//     transform: translateX(-10vw) translateY(18%) rotate(-5.15deg);
//     z-index: 11;
//     container-type: size;

//     .rec-content {
//       display: flex;
//       flex-direction: column;
//       align-items: center;
//       gap: 1.5vw;
//       height: 100%;
//       width: 30vw;
//       margin: 0 0 0 auto;
//       padding: 10% 20cqw;

//       .svg {
//         width: 3cqw;
//         height: 3cqw;
//       }
//     }
//   }

//   #red {
//     background-color: #ec6259;
//     border-color: #f4857d;
//     width: 75vw;
//     aspect-ratio: 1.5 / 1;
//     transform: translateX(22vw) translateY(20%);
//     z-index: 10;

//     .rec-content {
//       width: 100%;
//       display: flex;
//       flex-direction: column;
//       align-items: center;
//       padding: 3vw;
//       gap: 1vw;

//       span {
//         color: var(--text);
//         font-weight: 500;
//       }

//       #with-out {
//         display: flex;
//         align-items: center;
//         justify-content: center;
//         gap: 0.8rem;
//         font-weight: 600;

//         #out-logo {
//           width: auto;
//           height: 1.4vw;
//         }
//       }
//     }
//   }

//   #gray {
//     background-color: #27272a;
//     aspect-ratio: 1/1;
//     transform: translateY(20rem);
//     background-image: url("@/assets/landing/logo-repeat.png");
//     background-position: center top;
//     background-size: 2rem;
//   }

//   #green {
//     background-color: #2f9f9c;
//     border-color: #34cbc7;
//     aspect-ratio: 1.4 / 1;
//     transform: translateY(85%) translateX(-30vw) rotate(4deg);
//     z-index: 5;
//   }

//   #yellow {
//     background-color: #f9c457;
//     border-color: #ffde9a;
//     aspect-ratio: 1.5 / 1;
//     transform: translateY(71%) translateX(80vw) rotate(-4.3deg);
//     z-index: 12;
//   }

//   #blue {
//     background-color: #5a9cf9;
//     border-color: #7ab4ff;
//     aspect-ratio: 1.5 / 1;
//     transform: translateY(120%);
//     z-index: 1;
//   }

//   #landing-two {
//     bottom: 7vw;
//     width: 100vw;
//     height: auto;
//     position: absolute;
//     z-index: 30;
//     pointer-events: none;
//   }
// }

// #features-showcase {
//   display: flex;
//   justify-content: center;
//   align-items: center;
//   gap: 10rem;
//   flex-direction: column;
//   margin-top: 10rem;
//   width: 100%;

//   .features {
//     display: flex;
//     justify-content: center;
//     align-items: center;
//     flex-direction: column;
//     width: 100%;
//     padding: 0 15rem;

//     @media screen and (max-width: 1800px) {
//       padding: 0 10rem;
//     }

//     @media screen and (max-width: 1500px) {
//       padding: 0 7rem;
//     }

//     @media screen and (max-width: 1300px) {
//       padding: 0 5rem;
//     }

//     @media screen and (max-width: 1100px) {
//       padding: 0 3rem;
//     }

//     @media screen and (max-width: 768px) {
//       padding: 0 1rem;
//     }

//     @media screen and (max-width: 600px) {
//       gap: 10rem;
//     }

//     .feature {
//       display: flex;
//       justify-content: space-between;
//       align-items: center;
//       width: 100%;
//       gap: 10rem;

//       @media screen and (max-width: 1100px) {
//         gap: 5rem;
//       }

//       @media screen and (max-width: 600px) {
//         flex-direction: column;
//         gap: 2rem;
//       }

//       img {
//         height: 40rem;

//         @media screen and (max-width: 1500px) {
//           height: 30rem;
//         }

//         @media screen and (max-width: 1100px) {
//           width: 45vw;
//           height: auto;
//         }

//         @media screen and (max-width: 600px) {
//           width: 90%;
//         }
//       }

//       .text {
//         display: flex;
//         justify-content: center;
//         align-items: start;
//         gap: 0.5rem;
//         flex-direction: column;
//         flex-grow: 1;

//         .text-medium {
//           @media screen and (max-width: 1100px) {
//             font-size: 1.5rem;
//           }
//         }

//         span {
//           text-align: left;
//         }

//         .try {
//           width: 100%;

//           div {
//             cursor: pointer;
//             float: right;
//             padding: 1rem;

//             display: flex;
//             justify-content: center;
//             align-items: center;
//             gap: 0.8rem;
//             transition: transform 0.3s;

//             &:hover {
//               transform: scale(1.05);
//             }

//             span {
//               white-space: nowrap;
//               font-size: 1rem;
//               text-align: right;
//             }

//             svg {
//               height: 0.5rem;
//             }
//           }
//         }
//       }

//       &.reverse {
//         flex-direction: row-reverse;

//         @media screen and (max-width: 600px) {
//           flex-direction: column;
//         }
//       }

//       &:not(:first-child) {
//         margin-top: -10rem;

//         @media screen and (max-width: 1500px) {
//           margin-top: -5rem;
//         }

//         @media screen and (max-width: 1100px) {
//           margin-top: 0;
//         }
//       }
//     }
//   }
// }

// #landing-footer {
//   padding: 15rem;
//   display: flex;
//   justify-content: center;
//   align-items: center;
//   gap: 5rem;
//   flex-direction: column;

//   @media screen and (max-width: 1800px) {
//     padding: 15rem 10rem;
//   }

//   @media screen and (max-width: 1100px) {
//     padding: 15rem 8rem;
//   }

//   @media screen and (max-width: 768px) {
//     padding: 15rem 5rem;
//   }

//   @media screen and (max-width: 600px) {
//     padding: 15rem 1rem;
//   }

//   .text-large {
//     img {
//       height: 2.2rem;
//       padding: 0 0.3rem;
//     }
//   }

//   svg {
//     width: auto;
//     height: 25rem;

//     @media screen and (max-width: 1100px) {
//       height: 20rem;
//     }

//     @media screen and (max-width: 768px) {
//       height: 15rem;
//     }

//     @media screen and (max-width: 600px) {
//       height: 10rem;
//     }
//   }

//   .button {
//     width: 200px;
//     height: 50px;
//     font-size: 1.2rem;
//   }
// }
</style>
