<script setup lang="ts">
const slideRightPaths: string[] = [];
const slideLeftPaths: string[] = ['/', '/pricing', '/features'];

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
</script>

<template>
  <div class="main">
    <div class="about">
      <div class="section center">
        <div class="large">
          <img
            src="~/assets/landing/about-founders.png"
            alt="Out Founders"
            class="founders-img"
          />
          built
          <img
            class="light-logo"
            src="~/assets/logo/small-dark.png"
            alt="Out Logo"
          />
          <img
            class="dark-logo"
            src="~/assets/logo/small-light.png"
            alt="Out Logo"
          />
          for
          <span class="fancy">creators.</span>
        </div>
      </div>
      <div class="card">
        <img src="~/assets/landing/about-card.png" alt="Out Founders Card" />
      </div>
      <div class="separator"></div>
      <div class="descriptor">
        <span class="outline">Out Values</span>
        <span class="barcode">Our Mission</span>
      </div>
      <div class="section">
        <span class="large">
          We have one
          <span class="fancy">goal</span>
          <img
            class="comma"
            src="~/assets/landing/about-comma.png"
            alt="Comma"
          />
        </span>
        <span class="large">
          let <span class="fancy">anyone</span> create content.
        </span>
      </div>
      <div class="video">
        <video
          src="~/assets/landing/about-video.mp4"
          playsinline
          muted
          loop
          autoplay
        ></video>
        <div class="video-description">
          Out. in Japan - Elliot Jarnit-Bjergsoe
        </div>
        <img src="~/assets/landing/about-video-line.png" alt="Video Line" />
      </div>
      <div class="section">
        <span class="large"> And to not be afraid </span>
        <span class="large"> to take a <span class="fancy">risk</span>. </span>
      </div>
      <div class="separator"></div>
      <div class="descriptor">
        <span class="outline">Out Team</span>
        <span class="barcode">Collaboration</span>
      </div>
      <div class="section">
        <span class="large"> Wanna work with us? </span>
        <span class="small">
          We’re looking for individuals who value the same things we do. Who
          have a creator-oriented mindset and aren’t afraid to take risks.
        </span>
        <span class="large"> Sound like you? Shoot us. </span>
        <a class="email" href="mailto:jobs@out.so"> jobs@out.so </a>
      </div>
    </div>
    <div class="invert"></div>
  </div>
</template>

<style scoped lang="scss">
.main {
  margin-top: 100px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 64px 32px;
  position: relative;

  .about {
    max-width: 600px;
    gap: 32px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
}

.section {
  display: flex;
  flex-direction: column;
  gap: 22px;
  width: 100%;
  align-items: start;

  &.center {
    align-items: center;
  }

  img {
    height: 50px;
    width: auto;
    margin: 0 12px;
  }

  .fancy {
    font-family: "Lora", serif;
    font-style: italic;
    font-optical-sizing: auto;
    font-weight: 400;
  }

  .outline {
    font-size: 2.3rem;
    font-weight: 700;
  }

  .barcode {
    font-size: 1.5rem;
    font-weight: 700;
  }

  .large {
    font-size: 2.7rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .small {
    font-size: 0.9rem;
  }

  .email {
    font-size: 3rem;
    font-family: "Lora", serif;
    font-style: italic;
    font-optical-sizing: auto;
    font-weight: 400;
    align-self: end;
    color: var(--text);
    text-decoration: none;
  }
}

.shadow {
  text-shadow: 0px 4px 4px rgba(0, 0, 0, 0.25);
}

.separator {
  width: 100%;
  height: 4px;
  background-color: var(--opposite);
}

.card {
  width: 75%;
  display: flex;
  justify-content: center;
  margin: 32px 0;

  img {
    width: 100%;
    height: auto;
  }
}

.video {
  width: 100%;
  display: flex;
  justify-content: center;
  flex-direction: column;
  align-items: end;
  margin: 32px 0;
  position: relative;

  video {
    width: 100%;
    height: auto;
    border-radius: 16px;
  }

  .video-description {
    margin-top: 8px;
    font-size: 0.6rem;
    font-weight: 800;
    color: var(--background);
    text-shadow:
      rgb(0, 0, 0) 1px 0px 0px,
      rgb(0, 0, 0) 0.540302px 0.841471px 0px,
      rgb(0, 0, 0) -0.416147px 0.909297px 0px,
      rgb(0, 0, 0) -0.989992px 0.14112px 0px,
      rgb(0, 0, 0) -0.653644px -0.756802px 0px,
      rgb(0, 0, 0) 0.283662px -0.958924px 0px,
      rgb(0, 0, 0) 0.96017px -0.279415px 0px;
  }

  img {
    position: absolute;
    height: 125%;
    left: 35px;
    transform: translateY(10px);
  }
}

.founders-img {
  height: 70px !important;
  width: auto;
}

.descriptor {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;

  .outline {
    font-size: 1rem;
    font-weight: 800;
    color: var(--background);
    text-shadow:
      rgb(0, 0, 0) 1px 0px 0px,
      rgb(0, 0, 0) 0.540302px 0.841471px 0px,
      rgb(0, 0, 0) -0.416147px 0.909297px 0px,
      rgb(0, 0, 0) -0.989992px 0.14112px 0px,
      rgb(0, 0, 0) -0.653644px -0.756802px 0px,
      rgb(0, 0, 0) 0.283662px -0.958924px 0px,
      rgb(0, 0, 0) 0.96017px -0.279415px 0px;
  }

  .barcode {
    font-size: 1.2rem;
    font-family: "Libre Barcode 128 Text", sans-serif;
  }
}

.invert {
  position: absolute;
  backdrop-filter: invert(1);
  bottom: 0;
  left: 0;
  height: 515px;
  width: 100%;
  border-bottom: 1px solid var(--border);
  pointer-events: none;
}

.comma {
  align-self: flex-end;
  height: 14px !important;
  margin: 0 0 6px -3px !important;
}
</style>
