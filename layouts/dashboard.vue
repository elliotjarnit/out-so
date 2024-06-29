<script setup lang="ts">
const user = useSupabaseUser();
const route = useRoute();
</script>

<template>
  <div class="sidebar">
    <div class="sidebar-header">
      <div class="user-info">
        <img class="pfp" v-if="user?.user_metadata?.avatar_url" :src="user?.user_metadata?.avatar_url" alt="Profile Picture" />
        <img class="pfp" v-else src="~/assets/defaultpfp.png" alt="Profile Picture" />
        <span class="username">{{ user?.user_metadata?.username ?? 'User' }}</span>
      </div>
      <NuxtLink id="notification-link" to="/dashboard/notifications">
        <Icon name="iconoir:bell" />
      </NuxtLink>
    </div>
    <div class="sidebar-links">
      <div class="link" :class="{selected: route.path == '/dashboard/videos'}">
        <img src="~/assets/logo/small-light.png" class="icon" v-if="route.path == '/dashboard/videos'" alt="Out Logo"/>
        <img src="~/assets/logo/small-dark.png" class="icon" v-else alt="Out Logo" />
        <NuxtLink to="/dashboard/videos">All Videos</NuxtLink>
      </div>
      <div class="separator" />
      <div class="link" :class="{selected: route.path == '/dashboard/reupload'}">
        <Icon name="iconoir:upload" />
        <NuxtLink to="/dashboard/reupload">Reupload</NuxtLink>
      </div>
      <div class="link" :class="{selected: route.path == '/dashboard/tasks'}">
        <Icon name="iconoir:hourglass" />
        <NuxtLink to="/dashboard/tasks">Your Tasks</NuxtLink>
      </div>
    </div>
  </div>
  <div class="content">
    <slot />
  </div>
</template>

<style scoped lang="scss">
.sidebar {
  display: flex;
  flex-direction: column;
  width: 300px;
  height: 100vh;
  border-right: 2px solid #EDEDED;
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

  .link {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 1rem;
    transition: all 0.3s;
    cursor: pointer;

    &:hover {
      background-color: #EDEDED;
    }

    .icon {
      width: 24px;
      height: 24px;
    }

    a {
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      color: black;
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
  background-color: #EDEDED;
  margin: 0.5rem 0;
}

.content {
  padding: 2rem;
  height: 100vh;
  overflow-y: auto;
  width: calc(100% - 300px);
}
</style>
