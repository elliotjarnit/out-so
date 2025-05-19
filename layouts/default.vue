<script setup lang="ts">
const colorMode = useColorMode()

const session = await useUserSession()
const route = useRoute()

let isCeiling = false;
const isMobileMenuOpen = ref(false);

function toggleMobileMenu() {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
}

function closeMobileMenu() {
  isMobileMenuOpen.value = false;
}

function listener(e: WheelEvent) {
  const delta = e.deltaY;

  if (route.path === '/features') {
    document.documentElement.style.background = 'var(--opposite)';
    return;
  }

  if (delta < 0 && !isCeiling) {
    document.documentElement.style.background = 'var(--background)';
    isCeiling = true;
  } else if (delta > 0 && isCeiling) {
    document.documentElement.style.background = 'var(--opposite)';
    isCeiling = false;
  }
}

onMounted(() => {
  listener({ deltaY: document.documentElement.scrollTop } as WheelEvent);
  window.addEventListener('wheel', listener);
})

onUnmounted(() => {
  window.removeEventListener('wheel', listener);
})
</script>

<template>
  <div class="page">
    <div class="header">
      <div class="banner">
        <img src="~/assets/landing/stars.png" alt="Stars" />
        <span>
          Out v1.0 has launched! Keep in mind there may still be bugs, if you encounter any please report them in our <a href="/discord" target="_blank">Discord</a>.
        </span>
      </div>
      <div class="nav">
        <NuxtLink class="home-link" to="/">
          <img
            class="light-logo"
            src="~/assets/logo/full-dark.png"
            alt="Logo"
          />
          <img
            class="dark-logo"
            src="~/assets/logo/full-light.png"
            alt="Logo"
          />
        </NuxtLink>
        <div class="links" :class="{ 'mobile-open': isMobileMenuOpen }">
          <NuxtLink to="/pricing" class="nav-link" @click="closeMobileMenu">Pricing</NuxtLink>
          <NuxtLink to="/features" class="nav-link" @click="closeMobileMenu">Features</NuxtLink>
          <NuxtLink to="/about" class="nav-link" @click="closeMobileMenu">About</NuxtLink>
          <div class="mobile-auth" v-if="isMobileMenuOpen">
            <div v-if="!session" class="unauthed">
              <UIButton color="light" @click="() => { $router.push('/login'); closeMobileMenu(); }">
                Log In
              </UIButton>
              <UIButton color="dark" @click="() => { $router.push('/get-started'); closeMobileMenu(); }">
                Get Started
              </UIButton>
            </div>
            <div v-else class="authed">
              <UIButton color="dark" @click="() => { $router.push('/dashboard'); closeMobileMenu(); }">
                Dashboard
              </UIButton>
            </div>
          </div>
        </div>
        <div class="auth">
          <div v-if="!session" class="unauthed">
            <UIButton color="light" @click="$router.push('/login')">
              Log In
            </UIButton>
            <UIButton color="dark" @click="$router.push('/get-started')">
              Get Started
            </UIButton>
          </div>
          <div v-else class="authed">
            <UIButton color="dark" @click="$router.push('/dashboard')">
              Dashboard
            </UIButton>
          </div>
        </div>
        <button class="mobile-menu-button" @click="toggleMobileMenu" :class="{ 'open': isMobileMenuOpen }">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </div>
    <div class="content">
      <slot />
    </div>
    <div class="footer">
      <div class="footer-content">
        <div class="out">
          <img class="dark-logo" src="~/assets/logo/full-dark.png" alt="Logo" />
          <img
            class="light-logo"
            src="~/assets/logo/full-light.png"
            alt="Logo"
          />
          <span>Unify your content, without the struggle.</span>
          <div class="social-media">
            <NuxtLink to="/youtube" target="_blank" external>
              <img class="icon" src="~/assets/brands/youtube-dark.png" alt="YouTube" />
            </NuxtLink>
            <NuxtLink to="/discord" target="_blank" external>
              <icon name="iconoir:discord" />
            </NuxtLink>
            <NuxtLink to="/tiktok" target="_blank" external>
              <icon name="iconoir:tiktok" />
            </NuxtLink>
            <NuxtLink to="/instagram" target="_blank" external>
              <icon name="iconoir:instagram" />
            </NuxtLink>
            <NuxtLink to="/twitter" target="_blank" external>
              <icon name="iconoir:twitter" />
            </NuxtLink>
          </div>
        </div>
        <div class="links">
          <div class="section">
            <span class="title">PRODUCT</span>
            <NuxtLink to="/pricing" class="link">Pricing</NuxtLink>
            <NuxtLink to="/features" class="link">Features</NuxtLink>
          </div>
          <div class="section">
            <span class="title">COMPANY</span>
            <NuxtLink to="/about" class="link">About</NuxtLink>
            <NuxtLink to="/support" class="link">FAQ & Support</NuxtLink>
          </div>
          <div class="section">
            <span class="title">LEGAL</span>
            <NuxtLink to="/legal/tos" class="link">Terms</NuxtLink>
            <NuxtLink to="/legal/privacy" class="link">Privacy</NuxtLink>
            <NuxtLink to="/legal/refund" class="link">Refund Policy</NuxtLink>
          </div>
        </div>
      </div>
      <div class="divider"></div>
      <div class="copyright">
        <p>© 2025 Out, LLC</p>
        <p>All rights reserved.</p>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.page {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 0;
  width: 100%;
  background-color: var(--background);

  .content {
    align-items: center;
    padding: 0;
    width: 100%;
    min-height: 100vh;
    overflow: hidden;
    position: relative;
  }
}

.banner {
  min-height: 50px;
  width: 100vw;
  z-index: 1001;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background-color: var(--opposite);
  padding: 12px 4px;
  
  span {
    font-weight: 400;
    color: var(--background);
    font-size: 0.8rem;
    text-align: center;
  }

  img {
    width: auto;
    height: 20px;

    @media (max-width: 768px) {
      display: none;
    }
  }

  a {
    text-decoration: none;
    color: var(--background);
    font-weight: 700;
  }
}

.header {
  position: fixed;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-direction: column;
  width: 100vw;
  box-shadow: 0 2px 2px -2px var(--opposite) 40;
  background-color: var(--background);
  z-index: 1000;
  top: 0;
  box-sizing: border-box;

  .nav {
    display: flex;
    gap: 48px;
    align-items: center;
    width: 100vw;
    padding: 12px 36px;

    @media (max-width: 768px) {
      justify-content: space-between;
      padding: 12px 20px;
    }

    .links {
      display: flex;
      align-items: center;
      height: 55px;
      background-color: var(--primary);
      padding: 0 12px;
      border-radius: 12px;
      filter: brightness(1.02);
      gap: 4px;

      @media (max-width: 768px) {
        display: none;
        position: absolute;
        top: 100%;
        left: 0;
        width: 100%;
        height: auto;
        flex-direction: column;
        background-color: var(--background);
        padding: 1rem;
        border-radius: 0;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);

        &.mobile-open {
          display: flex;
        }

        .nav-link {
          width: 100%;
          justify-content: center;
        }

        .mobile-auth {
          display: flex;
          width: 100%;
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid var(--opposite2);

          .unauthed {
            display: flex;
            flex-direction: column;
            width: 100%;
            gap: 12px;

            button {
              width: 100%;
            }
          }

          .authed {
            width: 100%;

            button {
              width: 100%;
            }
          }
        }
      }

      .nav-link {
        display: flex;
        align-items: center;
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--opposite2);
        text-decoration: none;
        padding: 12px;
        border-radius: 8px;

        &:hover {
          background-color: var(--secondary);
        }

        &.router-link-active {
          background-color: var(--opposite);
          color: var(--background);
        }
      }
    }

    img {
      height: 35px;
    }
  }

  .mobile-menu-button {
    display: none;
    flex-direction: column;
    justify-content: space-between;
    width: 30px;
    height: 21px;
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 0;
    z-index: 10;

    @media (max-width: 768px) {
      display: flex;
    }

    span {
      width: 100%;
      height: 3px;
      background-color: var(--opposite);
      border-radius: 3px;
      transition: all 0.3s ease-in-out;
    }

    &.open {
      span:first-child {
        transform: translateY(9px) rotate(45deg);
      }

      span:nth-child(2) {
        opacity: 0;
      }

      span:last-child {
        transform: translateY(-9px) rotate(-45deg);
      }
    }
  }

  .home-link {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .auth {
    margin-left: auto;

    .unauthed {
      display: flex;
      gap: 12px;
      justify-content: center;
      align-items: center;

      @media (max-width: 768px) {
        display: none;
      }

      button {
        font-weight: 600 !important;
        padding: 10px 20px !important;
        border-radius: 12px !important;
        border: none !important;
      }
    }

    .authed {
      @media (max-width: 768px) {
        display: none;
      }
    }
  }
}

.footer {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  gap: 40px;
  padding: 1.5rem 8rem;
  width: 100%;
  height: 400px;
  background-color: var(--opposite);
  color: var(--background);
  box-shadow: 0 50vh 0 50vh var(--opposite);

  .footer-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 24px;
    width: 100%;
    max-width: 1000px;

    .out {
      display: flex;
      justify-content: center;
      align-items: start;
      gap: 16px;
      flex-direction: column;
      width: 150px;

      img {
        height: 40px;
      }

      span {
        font-size: 0.9rem;
        font-weight: 400;
        line-height: 1.5;
        color: var(--background);
      }

      .social-media {
        display: flex;
        gap: 4px;

        .icon {
          color: var(--background);
          width: 28px;
          height: 24px;
        }

        img {
          height: 24px !important;
          width: auto !important;
          padding: 4px;
        }

        a {
          color: var(--background);
        }
      }
    }

    .links {
      display: flex;
      justify-content: end;
      align-items: start;
      gap: 80px;
      width: 100%;
      max-width: 600px;

      .section {
        display: flex;
        flex-direction: column;
        gap: 8px;

        .title {
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--background);
        }

        .link {
          font-size: 0.9rem;
          font-weight: 400;
          color: var(--background);
          text-decoration: none;
        }

        .link:hover {
          text-decoration: underline;
        }
      }
    }
  }

  .divider {
    width: 100%;
    height: 2px;
    background-color: var(--opposite2);
    max-width: 1000px;
    opacity: 0.5;
  }

  .copyright {
    display: flex;
    justify-content: center;
    align-items: start;
    flex-direction: column;
    font-size: 0.9rem;
    font-weight: 400;
    color: var(--background);
    width: 100%;
    max-width: 1000px;

    a {
      color: var(--background);
      text-decoration: none;
    }
  }

  p {
    color: var(--background);
  }
}

.nav-link {
  color: var(--opposite2);
  text-align: center;
  font-family: Inter, sans-serif;
  font-size: 1rem;
  font-style: normal;
  font-weight: 400;
  line-height: normal;

  a {
    color: var(--opposite2);
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }
}
</style>
