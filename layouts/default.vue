<script setup lang="ts">
const colorMode = useColorMode()

const { loggedIn } = useUserSession();
</script>

<template>
  <div class="page">
    <div class="header">
      <div class="nav">
        <NuxtLink class="home-link" to="/">
          <img class="light-logo" src="~/assets/logo/full-dark.png" alt="Logo" />
          <img class="dark-logo" src="~/assets/logo/full-light.png" alt="Logo" />
        </NuxtLink>
        <NuxtLink class="nav-link"></NuxtLink>
      </div>
      <div class="auth">
        <div v-if="!loggedIn" class="unauthed">
          <NuxtLink to="/login" class="nav-link">Log in</NuxtLink>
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
    </div>
    <div class="content">
      <slot />
    </div>
    <div class="footer">
      <div class="footer-content">
        <div class="out-logo">
          <img src="~/assets/logo/full-dark.png" alt="Logo" class="light-logo" />
          <img src="~/assets/logo/full-light.png" alt="Logo" class="dark-logo" />
          <UIButton
            color="light"
            size="medium"
            @click="navigateTo('/get-started')"
          >
            Get Started
          </UIButton>
        </div>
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

.header {
  position: fixed;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  width: 100%;
  height: 70px;
  box-shadow: 0px 2px 2px -2px var(--opposite)40;
  background-color: var(--background);
  z-index: 1000;

  img {
    height: 25px;
  }

  .home-link {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .auth {
    .unauthed {
      display: flex;
      gap: 1.3rem;
      justify-content: center;
      align-items: center;

      a {
        text-decoration: none;
      }
    }
  }
}

.footer {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem 8rem;
  width: 100%;
  height: 200px;
  background-color: var(--primary);
  color: var(--text);

  img {
    height: 25px;
  }

  .out-logo {
    display: flex;
    gap: 2rem;
    align-items: center;
    flex-direction: column;
    width: 200px;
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
