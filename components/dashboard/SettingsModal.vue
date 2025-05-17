<script setup lang="ts">
const userData = await useUserSession();
const user = ref(userData.value?.user);

const auth = useAuth();
let { data: session } = await auth.useSession(useFetch);

const settings = ref<any>({});

watch(session, async () => {
  if (session.value?.user) {
    settings.value = JSON.parse(session.value?.user.settings || "{}");
  }
}, { immediate: true, deep: true });

async function settingsChange() {
  await auth.updateUser({
    settings: JSON.stringify(settings.value),
  });
}

const model = defineModel<boolean>();

const settingsPage = ref<"account" | "notifications" | "security" | "billing" | "2fa-setup" | "2fa-disable">(
  "account",
);

const editing = ref(false);
const editingField = ref<"username" | "email">();

async function saveEmail(email: string) {
  await auth.changeEmail({
    newEmail: email,
    callbackURL: "/dashboard",
  });
  showPopup("Check your email for a verification link");
}

async function saveUsername(username: string) {
  if (username.length < 2) {
    showPopup("Minimum username length is 2");
    return;
  }
  if (username.length > 40) {
    showPopup("Maximum username length is 40");
    return;
  }
  const result = await auth.updateUser({
    username,
  });
  if (!result.error) {
    showPopup("Username saved successfully");
  } else {
    showPopup("Failed to save username");
  }
}

function getValueForField(field: "username" | "email" | undefined): string {
  if (!field) return "";
  if (field === "username") {
    return session?.value?.user?.username || "";
  }
  if (field === "email") {
    return session?.value?.user?.email || "";
  }
  return "";
}

function saveForField(field: "username" | "email" | undefined, value: string) {
  if (!field) return;
  if (field === "username") {
    saveUsername(value);
  }
  if (field === "email") {
    saveEmail(value);
  }
}

function signOutEverywhere() {
  auth.revokeSessions();
  window.location.reload();
}

async function resetPassword() {
  const { error } = await auth.forgetPassword({
    email: session?.value?.user?.email || "",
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
const password = ref("");
const totpUrl = ref("");
const totpCode = ref("");

async function start2faSetup() {
  if (!password.value) return;

  const { data, error } = await auth.twoFactor.enable({
    password: password.value,
  });

  if (error) {
    showPopup("Failed to enable 2FA");
    settingsPage.value = "security";
  } else {
    totpUrl.value = data.totpURI;
  }
}

async function verifyTotp() {
  if (!totpCode.value || totpCode.value.length < 6) return;
  const { data, error } = await auth.twoFactor.verifyTotp({
    code: totpCode.value,
  })

  if (error) {
    showPopup("Failed to verify TOTP code");
  } else {
    showPopup("2FA enabled successfully");
    settingsPage.value = "security";
  }
  
  const sessionData = await auth.useSession(useFetch);
  session = sessionData.data;
}

async function reset2fa() {
  if (!password.value) return;
  const { data, error } = await auth.twoFactor.disable({
    password: password.value,
  });

  if (error) {
    showPopup("Failed to disable 2FA");
  } else {
    showPopup("2FA disabled successfully");
    settingsPage.value = "security";
  }

  const sessionData = await auth.useSession(useFetch);
  session = sessionData.data;
}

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

async function openBillingPortal() {
  const data = await $fetch("/api/stripe/billing-portal", {
    method: "POST",
  });

  if (data && data.url) {
    navigateTo(data.url, {
      external: true,
    });
  }
}

const { data: subscriptions } = await auth.subscription.list();

const activeSubscription = computed(() => {
  if (!subscriptions) return null;
  return subscriptions.find(sub => sub.status === "active" || sub.status === "trialing");
});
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
            :src="session?.user?.image || '/defaultpfp.png'"
            alt="Profile Picture"
          />
        </div>
        <div class="setting-item">
          <div class="setting-detail">
            <span class="setting-title">Username</span>
            <span class="setting-value">{{ session?.user?.username }}</span>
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
            <span class="setting-value">{{ session?.user?.email }}</span>
          </div>
          <UIButton
            class="setting-button"
            color="dark"
            @click="
              editing = true;
              editingField = 'email';
            "
          >
            Reset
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
            v-model="settings.notifications.email.newsletter"
            @change="settingsChange"
          />
        </div>
        <div class="setting-item">
          <div class="setting-detail">
            <span class="setting-subtitle">Login Attempts</span>
            <span class="setting-value">We’ll email you whenever a login is attempted to your account.</span>
          </div>
          <UIToggle
            class="setting-toggle"
            v-model="settings.notifications.email.loginAttempts"
            @change="settingsChange"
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
            v-model="settings.notifications.site.resyncAccounts"
            @change="settingsChange"
          />
        </div>
        <div class="setting-item">
          <div class="setting-detail">
            <span class="setting-subtitle">Tasks</span>
            <span class="setting-value">We’ll notify you whenever the status of your Out tasks are changed. </span>
          </div>
          <UIToggle
            class="setting-toggle"
            v-model="settings.notifications.site.tasks"
            @change="settingsChange"
          />
        </div>
        <div v-if="settings.notifications.site.tasks" class="setting-item" style="justify-content: start">
          <div class="setting-detail">
            <span class="setting-subtitle">Completed Imports</span>
          </div>
          <UIToggle
            class="setting-toggle"
            v-model="settings.notifications.site.completedImports"
            @change="settingsChange"
          />
        </div>
        <div v-if="settings.notifications.site.tasks" class="setting-item" style="justify-content: start">
          <div class="setting-detail">
            <span class="setting-subtitle">Completed Uploads</span>
          </div>
          <UIToggle
            class="setting-toggle"
            v-model="settings.notifications.site.completedUploads"
            @change="settingsChange"
          />
        </div>
        <div v-if="settings.notifications.site.tasks" class="setting-item" style="justify-content: start">
          <div class="setting-detail">
            <span class="setting-subtitle">Failed Tasks</span>
          </div>
          <UIToggle
            class="setting-toggle"
            v-model="settings.notifications.site.failedTasks"
            @change="settingsChange"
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
            <DashboardSessionIcon class="session-icon" :userAgent="session.userAgent" />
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
        <div class="setting-item" v-if="!session?.user?.twoFactorEnabled">
          <div class="setting-detail">
            <span class="setting-title">Two-Factor Authentication</span>
            <span class="setting-value">For added security, you can add an extra authentication method to your account.</span>
          </div>
          <UIButton
            class="setting-button"
            color="dark"
            style="padding: 12px; font-size: 0.8rem; white-space: nowrap;"
            @click="settingsPage = '2fa-setup'"
          >
            Setup 2FA
          </UIButton>
        </div>
        <div class="setting-item" v-else>
          <div class="setting-detail">
            <span class="setting-title">Two-Factor Authentication</span>
            <span class="setting-value">
              You have already successfully setup two-factor authentication. If you would like to change it, you can reset your current method.
            </span>
          </div>
          <UIButton
            class="setting-button"
            color="dark"
            style="padding: 12px; font-size: 0.8rem; white-space: nowrap;"
            @click="settingsPage = '2fa-disable'"
          >
            Reset 2FA
          </UIButton>
        </div>
      </div>
      <div v-else-if="settingsPage === 'billing'" class="settings-page">
        <div class="setting-item" style="margin-top: 8px;">
          <div class="setting-detail">
            <span class="setting-title" style="font-size: 1.1rem;">Subscription</span>
          </div>
          <span 
            class="setting-value" 
            style="font-size: 0.75rem; font-weight: 700; cursor: pointer;"
            @click="openBillingPortal"
          >
            Cancel or manage your subscription
          </span>
        </div>
        <div class="plans">
          <div class="plan free" :class="{ current: !activeSubscription }">
            <span class="current" v-if="!activeSubscription">
              Current Plan
            </span>
            <span class="name">Free</span>
            <span class="price">$0
              <span class="period">/month</span>
            </span>
            <div class="features">
              <div class="feature">
                <IconCheckCircle />
                5 Connected Accounts 
              </div>
              <div class="feature">
                <IconCheckCircle />
                50 Stored Videos
              </div>
              <div class="feature">
                <IconCheckCircle />
                25 Monthly Uploads
              </div>
            </div>
          </div>
          <div class="plan creator" :class="{ current: activeSubscription }">
            <span class="current" v-if="activeSubscription">
              Current Plan
            </span>
            <span class="name">Creator</span>
            <span class="price">$7.99
              <span class="period">/month</span>
            </span>
            <div class="features">
              <div class="feature">
                <IconCheckCircle />
                Unlimited Accounts
              </div>
              <div class="feature">
                <IconCheckCircle />
                1000 Stored Videos
              </div>
              <div class="feature">
                <IconCheckCircle />
                250 Monthly Uploads
              </div>
              <div class="feature">
                <IconCheckCircle />
                Automatic Video Syncing
              </div>
              <div class="feature">
                <IconCheckCircle />
                Quick Video Scheduling
              </div>
              <div class="feature">
                <IconCheckCircle />
                Premium Upload Priority
              </div>
              <div class="feature">
                <IconCheckCircle />
                Early Access to Features
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-else-if="settingsPage === '2fa-setup'" class="twofa-page">
        <template v-if="!totpUrl">
          <span class="title">Enter Password</span>
          <span class="subtitle">For security reasons, we need you to enter your password to continue.</span>
          <span class="subtitle"></span>
          <UIInput
            v-model="password"
            label="Password"
            type="password"
            @enter="start2faSetup"
          />
          <UIButton
            :disabled="!password"
            @click="start2faSetup"
            color="dark"
            style="width: 100%; margin: 8px 0;"
          >
            Continue
          </UIButton>
        </template>
        <template v-else>
          <span class="title" style="font-size: 1.1rem;">Two-Factor Authentication Setup</span>
          <span class="instructions">Please download an authenticator app (Google Authenticator, Microsoft Authenticator, or another TOTP-enabled authenticator app)</span>
          <span class="instructions" style="margin-top: 8px;">
            &#8226;In your authenticator app, press <strong>+</strong> or <strong>Add account</strong><br/>
            &#8226;Select <strong>Scan a QR code</strong><br/>
            &#8226;Scan the QR code below
          </span>
          <div class="qr-code">
            <vue-qrcode :value="totpUrl" :options="{ width: 270 }" />
          </div>
          <span class="instructions">
            Then, enter the six-digit code from your authenticator app below.
          </span>
          <UICodeInput style="margin-top: 8px;" v-model="totpCode" :length="6" numbers-only @enter="verifyTotp" />
          <UIButton
            :disabled="!totpCode || totpCode.length < 6"
            @click="verifyTotp"
            color="dark"
            style="padding: 12px 48px; margin: 8px 0;"
          >
            Finish
          </UIButton>
        </template>
      </div>
      <div v-else-if="settingsPage === '2fa-disable'" class="twofa-page">
        <span class="title">Two-Factor Authentication Reset</span>
        <span class="subtitle">For security reasons, we need you to enter your password to continue.</span>
        <UIInput
          v-model="password"
          label="Password"
          type="password"
          @enter="reset2fa"
        />
        <UIButton
          :disabled="!password"
          @click="reset2fa"
          color="dark"
          style="width: 100%; margin: 8px 0;"
        >
          Continue
        </UIButton>
      </div>
    </UIModal>
    <FieldEditorModal
      v-model="editing"
      :value="getValueForField(editingField)"
      :field="editingField || ''"
      @save="(value) => saveForField(editingField, value)"
    >
      <template v-if="editingField === 'email'">
        <div style="display:flex;justify-content: center;align-items: center;color:var(--ltext);font-size:0.9rem;">
          An email will be sent to your account with a link to reset your email.
        </div>
      </template>
    </FieldEditorModal>
  </div>
</template>

<style scoped lang="scss">
.twofa-page {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 8px;
  width: 400px;
}

.plans {
  display: flex;
  width: 100%;
  gap: 16px;
  align-items: flex-start;

  .plan {
    display: flex;
    flex-direction: column;
    width: 100%;
    padding: 24px;
    border-radius: 24px;
    border: 2px solid var(--border);
    position: relative;
    gap: 8px;
    
    &.current {
      border: 2px solid var(--opposite);
    }

    .current {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--opposite);
      margin-bottom: 8px;
      position: absolute;
      right: 24px;
    }

    .name {
      font-size: 1rem;
      color: var(--ltext);
    }

    .price {
      font-size: 2.5rem;
      font-weight: 600;
      color: var(--text);

      .period {
        font-size: 1rem;
        font-weight: 500;
        color: var(--opposite2);
        margin-bottom: 8px;
        margin-left: -6px;
      }
    }

    .features {
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-top: 16px;

      .feature {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.95rem;
        color: var(--opposite2);

        svg {
          width: 22px;
          height: 22px;
        }
      }
    }
  }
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
    width: auto;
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
    user-select: none;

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

    .session-icon {
      width: 24px;
      height: 24px;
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

.title {
  font-size: 1.3rem;
  font-weight: 600;
  color: var(--text);
  text-align: center;
}

.subtitle {
  font-size: 0.55rem;
  font-weight: 500;
  color: var(--text);
  text-align: center;
}

.instructions {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text);
  text-align: center;
}
</style>
