<script setup lang="ts">
const user = useUser();

async function logout() {
  await useRequestFetch()('/api/auth/logout', {
    method: 'POST',
  });

  window.location.reload();
}
</script>

<template>
  <div class="main">
    <div class="header">
      <div class="nav">
        <NuxtLink class="home-link" to="/">
          <img src="~/assets/logo/full-dark.png" alt="Logo" />
        </NuxtLink>
        <NuxtLink class="nav-link"></NuxtLink>
      </div>
      <div class="auth">
        <div class="unauthed" v-if="!user">
          <NuxtLink to="/login" class="nav-link">Log in</NuxtLink>
          <UiButton
            color="dark"
            @click="$router.push('/get-started')"
          >
            Get Started
            </UiButton>
        </div>
        <div class="authed" v-else>
          <UiButton
            color="dark"
            @click="logout"
          >
            Log out
          </UiButton>
        </div>

      </div>
    </div>
    <div class="content">
      <slot />
    </div>
  </div>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
}

.content {
  display: flex;
  flex-direction: column;
  padding: 0;
  width: 100%;
  min-height: calc(100vh - 70px);
  overflow: hidden;
  position: relative;
  height: 1px; // Fix
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  width: 100%;
  height: 70px;
  box-shadow: 0px 2px 2px -2px rgba(0, 0, 0, 0.25);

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

.nav-link {
  color: #39393A;
  text-align: center;
  font-family: Inter, sans-serif;
  font-size: 1rem;
  font-style: normal;
  font-weight: 400;
  line-height: normal;

  a {
    color: #39393A;
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }
}
</style>
