<script setup lang="ts">
const route = useRoute();

const { user } = useUserSession();

const settingsPopupOpen = ref(false);
const settingsPage = ref<'account' | 'notifications' | 'security' | 'billing'>('account');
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
    <UIModal v-model="settingsPopupOpen" no-close-on-sides>
      <div v-if="settingsPage === 'account'">
        <p>Coming Soonish</p>
      </div>
      <div v-else-if="settingsPage === 'notifications'">
        <p>Coming Soonish</p>
      </div>
      <div v-else-if="settingsPage === 'security'">
        <p>Coming Soonish</p>
      </div>
      <div v-else-if="settingsPage === 'billing'">
        <p>Coming Soonish</p>
      </div>
      <template #left>
        <div class="settings-sidebar">
          <div
            class="settings-sidebar-item"
            @click="settingsPage = 'account'"
            :class="{ selected: settingsPage === 'account' }"
          >
            <Icon name="iconoir:profile-circle" />
            My Account
          </div>
          <div
            class="settings-sidebar-item"
            @click="settingsPage = 'notifications'"
            :class="{ selected: settingsPage === 'notifications' }"
          >
            <Icon name="iconoir:bell" />
            Notifications
          </div>
          <div
            class="settings-sidebar-item"
            @click="settingsPage = 'security'"
            :class="{ selected: settingsPage === 'security' }"
          >
            <Icon name="iconoir:shield-check" />
            Security
          </div>
          <div
            class="settings-sidebar-item"
            @click="settingsPage = 'billing'"
            :class="{ selected: settingsPage === 'billing' }"
          >
            <Icon name="iconoir:credit-card" />
            Billing
          </div>
        </div>
      </template>
    </UIModal>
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
  border-right: 2px solid #ededed;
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
    color: black;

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
    color: black;

    &:hover {
      background-color: #ededed;
    }

    .icon {
      width: 24px;
      height: 24px;
    }

    &.selected {
      background-color: black;
      color: white;

      a {
        color: white;
      }
    }
  }
}

.separator {
  width: 100%;
  height: 2px;
  background-color: #ededed;
  margin: 0.5rem 0;
}

.content {
  padding: 2rem;
  height: 100vh;
  overflow-y: auto;
  width: calc(100% - 15rem);
}

.settings-sidebar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  height: 100%;
  width: 100%;
  position: relative;

  .settings-sidebar-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px;
    cursor: pointer;
    transition: all 0.3s;
    font-size: 15px;
    font-weight: 500;
    color: black;
    border-radius: 12px;

    .icon {
      width: 22px;
      height: 22px;
    }

    &.selected {
      background-color: black;
      color: white;
    }

    &:hover {
      background-color: #ededed;
    }
  }
}
</style>
