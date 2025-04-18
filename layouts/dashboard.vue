<script setup lang="ts">
const route = useRoute();
const session = await useUserSession();
const auth = useAuth();

const settingsPopupOpen = ref(false);

const sidebarExtended = ref(false);

const { data: subscriptions } = await auth.subscription.list();

const activeSubscription = computed(() => {
  if (!subscriptions) return null;
  return subscriptions.find(sub => sub.status === "active" || sub.status === "trialing");
});

const { data: notificationCount, refresh } = await useLazyFetch('/api/users/me/notifications/unreadCount');
</script>

<template>
  <div class="dashboard">
    <div v-if="$device.isMobile" class="mobile">
      <div class="icons">
        <img class="light-logo" src="~/assets/logo/small-dark.png" alt="Out.so logo" />
        <img class="dark-logo" src="~/assets/logo/small-light.png" alt="Out.so logo" />
        <Icon name="iconoir:smartphone-device" />
      </div>
      <div class="text">
        <span>Out is not yet supported on mobile ):</span>
        <span class="small">Use a desktop browser for the best experience.</span>
      </div>
    </div>
    <template v-else>
      <div class="topbar">
        <div class="left">
          <Icon @click="sidebarExtended = !sidebarExtended" name="iconoir:menu" class="menu-icon" />
          <img class="light-logo" src="~/assets/logo/full-dark.png" @click="navigateTo('/')" />
          <img class="dark-logo" src="~/assets/logo/full-light.png" @click="navigateTo('/')" />
        </div>
        <div class="user-container">
          <div class="user-info" @click="navigateTo(`/@${session?.user.username}`)">
            <!--        <img class="pfp" v-if="user?.picture" :src="user?.user_metadata?.avatar_url" alt="Profile Picture" />-->
            <img
              class="pfp"
              :src="session?.user.image || '/defaultpfp.png'"
              alt="Profile Picture"
            />
            <span class="username">{{ session?.user.username ?? "User" }}</span>
          </div>
          <DashboardNotificationsDropdown @close="refresh">
          <div class="notification-bell">
            <Icon id="notification-link" name="iconoir:bell" />
            <div class="notification-count" v-if="notificationCount || 0 > 0">
              {{ notificationCount }}
            </div>
          </div>
          </DashboardNotificationsDropdown>
        </div>
      </div>
      <div @click="sidebarExtended = false" class="container">
        <div class="sidebar" :class="{ open: sidebarExtended }">
          <div class="sidebar-links">
            <div class="sidebar-links-top">
              <NuxtLink
                class="link"
                :class="{ selected: route.path?.startsWith('/dashboard/videos') }"
                to="/dashboard/videos"
              >
                <!-- <div class="icon">
                  <img
                    v-if="route.path?.startsWith('/dashboard/videos')"
                    src="~/assets/logo/small-light.png"
                    class="icon light-logo"
                    alt="Out Logo"
                  />
                  <img
                    v-else
                    src="~/assets/logo/small-dark.png"
                    class="icon light-logo"
                    alt="Out Logo"
                  />
                  <img
                    v-if="route.path?.startsWith('/dashboard/videos')"
                    src="~/assets/logo/small-dark.png"
                    class="icon dark-logo"
                    alt="Out Logo"
                  />
                  <img
                    v-else
                    src="~/assets/logo/small-light.png"
                    class="icon dark-logo"
                    alt="Out Logo"
                  />
                </div> -->
                <Icon name="iconoir:view-grid" />
                All Videos
              </NuxtLink>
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
                :class="{ selected: route.path?.startsWith('/dashboard/accounts') }"
                to="/dashboard/accounts"
              >
                <Icon name="iconoir:profile-circle" />
                Accounts
              </NuxtLink>
              <NuxtLink
                class="link"
                :class="{ selected: route.path?.startsWith('/dashboard/tasks') }"
                to="/dashboard/tasks"
              >
                <Icon name="iconoir:task-list" />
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
              <div class="upgrade" v-if="!activeSubscription">
                <button color="dark" @click="navigateTo('/pricing')">
                  <img src="~/assets/landing/stars.png" alt="Stars" />
                  Upgrade
                </button>
              </div>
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
  </div>
</template>

<style scoped lang="scss">
.mobile {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  align-items: center;
  width: 100%;
  height: 100vh;
  background-color: var(--background);
  padding: 160px 32px;
  text-align: center;

  .icons {
    display: flex;
    gap: 32px;
    align-items: center;

    img {
      width: auto;
      height: 50px;
    }

    .icon {
      width: 60px;
      height: 60px;
      color: var(--text);
    }
  }

  .text {
    display: flex;
    flex-direction: column;
    gap: 32px;

    span {
      font-size: 1.05rem;
      font-weight: 600;
      color: var(--text);

      &.small {
        font-size: 0.9rem;
        font-weight: 300;
      }
    }
  }
}

.dashboard {
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
}

.notification-bell {
  position: relative;

  .notification-count {
    position: absolute;
    top: -4px;
    right: -2px;
    background-color: #F24B41;
    color: white;
    border-radius: 50%;
    min-width: 12px;
    height: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.6rem;
    font-weight: 600;
    box-shadow: 0 0 0 2px var(--background);
  }
}

.topbar {
  display: flex;
  border-bottom: 2px solid var(--border);
  width: 100%;
  background-color: var(--background);
  padding: 0.75rem;
  padding-left: 1.5rem;
  padding-right: 1.5rem;
  justify-content: space-between;
  align-items: center;

  .left {
    display: flex;
    align-items: center;
    gap: 1rem;

    img {
      cursor: pointer;
    }
  }

  img {
    height: 24px;
    color: var(--text);
  }

  .menu-icon {
    width: 36px;
    height: 36px;
    color: var(--text);
    display: none;
  }
}

.upgrade {
  width: 100%;
  border-top: 2px solid var(--border);
  button {
    width: 100%;
    background-color: #F24B41;
    color: white;
    font-weight: 500;
    font-size: 0.9rem;
    padding: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
    transition: all 0.3s;

    img {
      width: auto;
      height: 22px;
    }

    &:hover {
      background-color: #90110a;
    }
  }
}

@media screen and (max-width: 800px) {
  .topbar {
    .menu-icon {
      display: block;
    }
  }
}

.user-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  justify-content: end;

  .user-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;

    .pfp {
      width: 40px;
      height: 40px;
      border-radius: 50%;
    }

    .username {
      font-size: 1rem;
      font-weight: 600;
    }
  }

  #notification-link {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    color: var(--text);
    cursor: pointer;

    .icon {
      width: 100%;
      height: 100%;
      transition: all 0.3s;
    }
  }
}

.container {
  display: flex;
  width: 100%;
  height: 100%;
}

.sidebar {
  display: flex;
  flex-direction: column;
  width: 15rem;
  height: calc(100vh - 66px);
  background-color: var(--background);
  border-right: 2px solid var(--border);
  position: relative;
}

@media screen and (max-width: 800px) {
  .sidebar {
    display: none;
    position: absolute;
    z-index: 1000;

    &.open {
      display: flex;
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
  background-color: var(--border);
  margin: 0.5rem 0;
}

.content {
  padding: 2rem;
  height: calc(100vh - 66px);
  overflow-y: scroll;
  width: calc(100% - 15rem);
  background-color: var(--background);
}

@media screen and (max-width: 800px) {
  .content {
    width: 100%;
  }
}
</style>
