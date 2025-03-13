<script setup lang="ts">
const auth = useAuth();
const { data: userData } = await auth.useSession(useFetch)
const user = ref(userData.value?.user);

const model = defineModel<boolean>();

const settingsPage = ref<"account" | "notifications" | "security" | "billing">(
  "account",
);

const editing = ref(false);
const editingField = ref<"username" | "email">();

async function saveUsername(username: string) {
  try {
    await $fetch("/api/users/me", {
      method: "PATCH",
      body: {
        username,
      },
    });
    showPopup("Username saved successfully");
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (e) {
    showPopup("Failed to save username");
  }
}

function getValueForField(field: "username" | "email" | undefined): string {
  if (!field) return "";
  if (field === "username") {
    return user.value?.username || "";
  }
  return "";
}

function saveForField(field: "username" | "email" | undefined, value: string) {
  if (!field) return;
  if (field === "username") {
    saveUsername(value);
  }
}

function signOutEverywhere() {
  auth.revokeSessions();
  window.location.reload();
}

async function resetPassword() {
  const { error } = await auth.forgetPassword({
    email: user.value?.email || "",
    redirectTo: '/reset-password'
  })

  if (!error) {
    showPopup("Check your email for a password reset link");
  } else {
    showPopup("Failed to send password reset email");
  }
}

const sessions = ref<any[]>([]);

onMounted(async () => {
  const { data, error } = await auth.listSessions()
  if (!error) {
    sessions.value = data;
  }
});

async function revokeSession(token: string) {
  const session = sessions.value.find((s) => s.token === token);
  sessions.value = sessions.value.filter((session) => session.token !== token);
  const { error } = await auth.revokeSession({
    token
  })
  if (error) {
    sessions.value.push(session);
  } else {
    const { data } = await auth.getSession();
    if (!data || !data.user) {
      navigateTo("/login");
    }
  }
}
</script>

<template>
  <div>
    <UIModal v-model="model" no-close-on-sides>
      <template #left>
        <div class="settings-sidebar">
          <div
            class="settings-sidebar-item"
            :class="{ selected: settingsPage === 'account' }"
            @click="settingsPage = 'account'"
          >
            <Icon name="iconoir:profile-circle" />
            My Account
          </div>
          <div
            class="settings-sidebar-item"
            :class="{ selected: settingsPage === 'notifications' }"
            @click="settingsPage = 'notifications'"
          >
            <Icon name="iconoir:bell" />
            Notifications
          </div>
          <div
            class="settings-sidebar-item"
            :class="{ selected: settingsPage === 'security' }"
            @click="settingsPage = 'security'"
          >
            <Icon name="iconoir:shield-check" />
            Security
          </div>
          <div
            class="settings-sidebar-item"
            :class="{ selected: settingsPage === 'billing' }"
            @click="settingsPage = 'billing'"
          >
            <Icon name="iconoir:credit-card" />
            Billing
          </div>
        </div>
      </template>
      <div v-if="settingsPage === 'account'" class="settings-page">
        <div class="setting-pfp">
          <img
            :src="user?.image || '/defaultpfp.png'"
            alt="Profile Picture"
          />
        </div>
        <div class="setting-item">
          <div class="setting-detail">
            <span class="setting-title">Username</span>
            <span class="setting-value">{{ user?.username }}</span>
          </div>
          <UIButton
            class="setting-button"
            color="dark"
            @click="
              editing = true;
              editingField = 'username';
            "
          >
            Edit
          </UIButton>
        </div>
        <div class="setting-item">
          <div class="setting-detail">
            <span class="setting-title">Email Address</span>
            <span class="setting-value">{{ user?.email }}</span>
          </div>
          <UIButton
            class="setting-button"
            color="dark"
            @click=""
          >
            Edit
          </UIButton>
        </div>
        <div class="setting-item">
          <div class="setting-detail">
            <span class="setting-title">Theme</span>
            <div class="color-mode-select">
              <button @click="$colorMode.preference = 'system'" :class="{ selected: $colorMode.preference === 'system' }">
                <img src="~/assets/dashboard/settings/system-theme.png" alt="System Theme" />
              </button>
              <button @click="$colorMode.preference = 'light'" :class="{ selected: $colorMode.preference === 'light' }">
                <img src="~/assets/dashboard/settings/light-theme.png" alt="Light Theme" />
              </button>
              <button @click="$colorMode.preference = 'dark'" :class="{ selected: $colorMode.preference === 'dark' }">
                <img src="~/assets/dashboard/settings/dark-theme.png" alt="Dark Theme" />
              </button>
            </div>
          </div>
          <div></div>
        </div>
      </div>
      <div v-else-if="settingsPage === 'notifications'" class="settings-page">
        <div class="setting-item" style="margin-bottom: -16px;">
          <div class="setting-detail">
            <span class="setting-title">Email Notifications</span>
          </div>
        </div>
        <div class="setting-item">
          <div class="setting-detail">
            <span class="setting-subtitle">Newsletter</span>
            <span class="setting-value">You’re automatically opted into our newsletter. This contains updates, promotions, or any announcements we have.</span>
          </div>
          <UIToggle
            class="setting-toggle"
          />
        </div>
        <div class="setting-item">
          <div class="setting-detail">
            <span class="setting-subtitle">Login Attempts</span>
            <span class="setting-value">We’ll email you whenever a login is attempted to your account.</span>
          </div>
          <UIToggle
            class="setting-toggle"
          />
        </div>
        <div class="setting-item" style="margin-top: 30px;">
          <div class="setting-detail">
            <span class="setting-title">Site Notifications</span>
            <span class="setting-value">These notifications can be seen in your notifications center. </span>
          </div>
        </div>
        <div class="setting-item">
          <div class="setting-detail">
            <span class="setting-subtitle">Re-Sync Accounts</span>
            <span class="setting-value">We’ll notify you whenever a connection to one of your accounts has expired. </span>
          </div>
          <UIToggle
            class="setting-toggle"
          />
        </div>
        <div class="setting-item">
          <div class="setting-detail">
            <span class="setting-subtitle">Tasks</span>
            <span class="setting-value">We’ll notify you whenever the status of your Out tasks are changed. </span>
          </div>
          <UIToggle
            class="setting-toggle"
          />
        </div>
        <div class="setting-item" style="justify-content: start">
          <div class="setting-detail">
            <span class="setting-subtitle">Completed Imports</span>
          </div>
          <UIToggle
            class="setting-toggle"
          />
        </div>
        <div class="setting-item" style="justify-content: start">
          <div class="setting-detail">
            <span class="setting-subtitle">Completed Uploads</span>
          </div>
          <UIToggle
            class="setting-toggle"
          />
        </div>
        <div class="setting-item" style="justify-content: start">
          <div class="setting-detail">
            <span class="setting-subtitle">Failed Tasks</span>
          </div>
          <UIToggle
            class="setting-toggle"
          />
        </div>
      </div>
      <div v-else-if="settingsPage === 'security'" class="settings-page">
        <div class="setting-item">
          <div class="setting-detail">
            <span class="setting-title">Recent Sessions</span>
            <div class="setting-value" style="font-size: 0.85rem;">You have recently signed into your Out account on the following devices:
              <div
                class="signout-button"
                @click="signOutEverywhere"
              >
                Sign out everywhere
              </div>
            </div>
          </div>
        </div>
        <div class="sessions">
          <div
            class="session"
            v-for="session in sessions"
            :key="session.id"
          >
            <icon name="iconoir:laptop" />
            <div class="details">
              <span class="detail">{{ session.location }}</span>
              <span class="detail">
                {{ 
                  new Date(session.lastLogin).toLocaleString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                  })
                }}
              </span>
            </div>
            <Icon class="delete" name="iconoir:trash" @click="revokeSession(session.token)" />
          </div>
        </div>
        <div class="setting-item">
          <div class="setting-detail">
            <span class="setting-title">Password</span>
            <span class="setting-value">For security reasons, we'll send a reset link to the email associated with your account.</span>
          </div>
          <UIButton
            class="setting-button"
            color="dark"
            style="padding: 12px; font-size: 0.8rem; white-space: nowrap;"
            @click="resetPassword"
          >
            Reset Password
          </UIButton>
        </div>
      </div>
      <div v-else-if="settingsPage === 'billing'">
        <p>Coming Soonish</p>
      </div>
    </UIModal>
    <FieldEditorModal
      v-model="editing"
      :value="getValueForField(editingField)"
      @save="(value) => saveForField(editingField, value)"
    />
  </div>
</template>

<style scoped lang="scss">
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
    color: var(--text);
    border-radius: 12px;

    &:hover {
      background-color: var(--secondary);
    }

    .icon {
      width: 22px;
      height: 22px;
      color: var(--text);
    }

    &.selected {
      background-color: var(--opposite);
      color: var(--text2);

      .icon {
        width: 22px;
        height: 22px;
        color: var(--text2);
      }
    }
  }
}

.settings-page {
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding: 16px;
  height: 100%;
  width: 100%;
  align-items: center;
  overflow-y: auto;

  .setting-pfp {
    width: 100px;
    height: 100px;
    border-radius: 50%;
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .setting-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    gap: 22px;

    .setting-detail {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .setting-value {
      font-size: 15px;
      font-weight: 400;
    }

    .setting-button {
      padding-left: 32px;
      padding-right: 32px;
    }
  }
}

.sessions {
  display: flex;
  flex-direction: column;
  align-self: start;
  gap: 16px;
  max-height: 180px;
  overflow-y: auto;

  .session {
    display: flex;
    align-items: center;
    gap: 12px;
    border-radius: 12px;
    background-color: var(--background2);
    color: var(--text);
    font-size: 15px;
    padding-right: 16px;

    .details {
      display: flex;
      flex-direction: column;
    }

    .detail {
      font-size: 0.75rem;
      font-weight: 500;
    }

    .icon {
      width: 32px;
      height: 32px;
    }

    .delete {
      cursor: pointer;
      color: #B70000;
      width: 18px;
      height: 18px;
      opacity: 0;
      transition: all 0.3s;
    }


    &:hover {
      .delete {
        opacity: 1;
      }
    }
  }
}

.setting-title {
  font-size: 18px;
  font-weight: 700;
}

.setting-subtitle {
  font-size: 16px;
  font-weight: 500;
}


.color-mode-select {
  display: flex;
  gap: 16px;
  padding-top: 8px;

  button {
    width: 137px;
    height: 100px;
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    transition: all 0.3s;
    margin: 0;
    padding: 0;
    border-radius: 8px;
    border: 2px solid var(--background);
    overflow: hidden;
    background-color: var(--background);

    &.selected {
      border: 2px solid var(--text);
      background-color: var(--text);
    }

    img {
      width: 100%;
      height: 100%;
    }
  }
}

.setting-toggle {
  min-width: 42px;
}

.signout-button {
  font-size: 0.75rem;
  width: 100%;
  color: #B70000;
  cursor: pointer;
  font-weight: 800;
  margin-top: 2px;
}
</style>
