<script setup lang="ts">
const colorMode = useColorMode()

const route = useRoute();

const { user } = useUserSession();

const settingsPopupOpen = ref(false);
</script>

<template>
  <div class="dashboard">
    <div class="sidebar">
      <div class="sidebar-header">
        <div class="user-info" @click="navigateTo(`/@${user?.username}`)">
          <!--        <img class="pfp" v-if="user?.picture" :src="user?.user_metadata?.avatar_url" alt="Profile Picture" />-->
          <img
            class="pfp"
            :src="user?.profilePicture || '/defaultpfp.png'"
            alt="Profile Picture"
          />
          <span class="username">{{ user?.username ?? "User" }}</span>
        </div>
        <NuxtLink id="notification-link" to="/dashboard/notifications">
          <Icon name="iconoir:bell" />
        </NuxtLink>
      </div>
      <div class="sidebar-links">
        <div class="sidebar-links-top">
          <NuxtLink
            class="link"
            :class="{ selected: route.path?.startsWith('/dashboard/videos') }"
            to="/dashboard/videos"
          >
            <div v-if="colorMode.value === 'light'" class="icon">
              <img
                v-if="route.path?.startsWith('/dashboard/videos')"
                src="~/assets/logo/small-light.png"
                class="icon"
                alt="Out Logo"
              />
              <img
                v-else
                src="~/assets/logo/small-dark.png"
                class="icon"
                alt="Out Logo"
              />
            </div>
            <div v-else class="icon">
              <img
                v-if="route.path?.startsWith('/dashboard/videos')"
                src="~/assets/logo/small-dark.png"
                class="icon"
                alt="Out Logo"
              />
              <img
                v-else
                src="~/assets/logo/small-light.png"
                class="icon"
                alt="Out Logo"
              />
            </div>
            All Videos
          </NuxtLink>
          <div class="separator" />
          <NuxtLink
            class="link"
            :class="{ selected: route.path == '/dashboard/reupload' }"
            to="/dashboard/reupload"
          >
            <Icon name="iconoir:upload" />
            Reupload
          </NuxtLink>
          <NuxtLink
            class="link"
            :class="{ selected: route.path?.startsWith('/dashboard/tasks') }"
            to="/dashboard/tasks"
          >
            <Icon name="iconoir:hourglass" />
            Your Tasks
          </NuxtLink>
        </div>
        <div class="sidebar-links-bottom">
          <a
            class="link"
            :class="{ selected: settingsPopupOpen }"
            @click="settingsPopupOpen = true"
          >
            <Icon name="iconoir:settings" />
            Settings
          </a>
          <a class="link" @click="signOut()">
            <Icon name="iconoir:log-out" />
            Log Out
          </a>
        </div>
      </div>
    </div>
    <div class="content">
      <slot />
    </div>
    <DashboardSettingsModal
      v-model="settingsPopupOpen"
      @close="settingsPopupOpen = false"
    />
  </div>
</template>

<style scoped lang="scss">
.dashboard {
  display: flex;
  width: 100vw;
  height: 100vh;
}

.sidebar {
  display: flex;
  flex-direction: column;
  width: 15rem;
  height: 100vh;
  background-color: var(--primary);
  border-right: 2px solid var(--secondary);
  position: relative;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;

  .user-info {
    display: flex;
    align-items: center;
    gap: 1rem;
    cursor: pointer;

    .pfp {
      width: 40px;
      height: 40px;
      border-radius: 50%;
    }

    .username {
      font-size: 0.95rem;
      font-weight: 600;
    }
  }

  #notification-link {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 19px;
    height: 19px;
    color: var(--text);

    .icon {
      width: 100%;
      height: 100%;
      transition: all 0.3s;

      &:hover {
        //transform: scale(1.1);
      }
    }
  }
}

.sidebar-links {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex-grow: 1;

  .link {
    z-index: 10;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 1rem;
    transition: all 0.3s;
    cursor: pointer;
    text-decoration: none;
    font-size: 0.9rem;
    font-weight: 500;
    color: var(--text);

    &:hover {
      background-color: var(--secondary);
    }

    .icon {
      width: 24px;
      height: 24px;
      color: var(--text);
    }

    &.selected {
      background-color: var(--opposite);
      color: var(--text2);

      a {
        color: var(--text2);
      }

      .icon {
        width: 24px;
        height: 24px;
        color: var(--text2);
      }
    }
  }
}

.separator {
  width: 100%;
  height: 2px;
  background-color: var(--secondary);
  margin: 0.5rem 0;
}

.content {
  padding: 2rem;
  height: 100vh;
  overflow-y: auto;
  width: calc(100% - 15rem);
  background-color: var(--background);
}
</style>
