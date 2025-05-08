<script setup lang="ts">
definePageMeta({
  layout: "simple",
  middleware: "auth",
});

const stage = ref(1);
const youtubeSelected = ref(false);
const instagramSelected = ref(false);
const tiktokSelected = ref(false);

const importLoading = ref(false);

const authClient = useAuth();

const { data: accounts } = await useLazyFetch<(Provider & { import?: boolean })[]>(
  "/api/users/me/linked-accounts?videoCount=true",
  {
    transform: (data) => {
      if (data.length > 0) {
        return data;
      }
      return [];
    },
  },
);
let popup: Window | null = null;

const nuxtApp = useNuxtApp();

const { data: limits } = await useLazyFetch<any>(
  "/api/users/me/limits",
  {
    getCachedData(key) {
      return nuxtApp.payload.data[key] || nuxtApp.static.data[key];
    },
  },
);

const fillPercentage = computed(() => {
  if (limits.value?.maxAccountCount) {
    const percentage = ((accounts.value?.length || 0) / limits.value.maxAccountCount) * 100;
    return percentage > 0 ? `${percentage}%` : "0%";
  }
  return "0%";
});

const accountLimitReached = computed(() => {
  if (limits.value?.maxAccountCount && accounts.value) {
    return accounts.value.length >= limits.value.maxAccountCount;
  }
  return false;
});

onMounted(() => {
  window.addEventListener("message", (event) => {
    console.log(event);
    const data = event.data;
    if (data?.type === "account-linked") {
      popup?.close();

      // Check if account already exists
      if (accounts.value?.some((account: any) => account.id === data.id)) {
        return;
      }

      accounts.value?.push({
        type: data.provider,
        data: data.data,
        id: data.id,
        import: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
  });
});

const importAccounts = computed(() => {
  return accounts.value?.filter((account: any) => account.import);
});

function connect(platform: "tiktok" | "instagram" | "youtube") {
  const url = location.origin + `/link/${platform}`;

  popup = window.open(url, "popUpWindow", "width=600,height=600");
  popup?.focus();
}

function hasAccountType(platform: string) {
  return accounts.value?.some((account: any) => account.type === platform);
}

function getAccountsForPlatform(platform: string) {
  return accounts.value?.filter((account: any) => account.type === platform);
}

async function skipOnboarding() {
  await fetchWithAuth("/api/users/me", {
    method: "PATCH",
    body: {
      setupCompleted: true,
    },
  });
  await navigateTo("/dashboard/tasks");
}

const nextDisabled = computed(() => {
  if (stage.value === 1) {
    return !(
      youtubeSelected.value ||
      instagramSelected.value ||
      tiktokSelected.value
    );
  } else if (stage.value === 2) {
    return accounts.value?.length === 0;
  } else if (stage.value === 3) {
    return importAccounts.value?.length === 0;
  }
  return false;
});

async function startImport() {
  const selectedAccounts = importAccounts.value?.map(
    (account: any) => account.id,
  );
  if (!selectedAccounts) {
    return;
  }
  const tasks = [];

  for (const account of selectedAccounts) {
    try {
      const importTask: any = await fetchWithAuth("/api/tasks/import", {
        method: "POST",
        body: JSON.stringify({
          id: account,
          ids: videosToImport.value || undefined,
        }),
      });
      tasks.push(importTask);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (e) {
      console.error("Failed to start import task");
      throw new Error("Failed to start import task");
    }
  }

  return tasks;
}

async function next() {
  if (nextDisabled.value) {
    return;
  }

  if (stage.value === 4) {
    importLoading.value = true;
    try {
      const tasks = await startImport();
      if (!tasks || tasks.length === 0) {
        importLoading.value = false;
        return;
      }
    } catch (e) {
      console.error(e);
      importLoading.value = false;
      return;
    }

    // Change setup completed status
    try {
      await fetchWithAuth("/api/users/me", {
        method: "PATCH",
        body: {
          setupCompleted: true,
        },
      });
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (e) {
      console.error("Failed to update setup completed status");
      importLoading.value = false;
      return;
    }

    importLoading.value = false;
    await navigateTo("/dashboard/tasks");
    return;
  }

  if (stage.value === 3) {
    const totalVideoCount = importAccounts.value?.reduce(
      (acc: number, account: any) => acc + account.data.videoCount,
      0,
    ) || 0;

    if (totalVideoCount > (limits.value?.videosLeft || 50)) {
      stage.value = 5;
      return;
    }
  }

  if (stage.value === 5) {
    stage.value = 4;
    return;
  }

  stage.value++;
}

const videosToImport = ref<string[]>([]);
</script>

<template>
  <div class="setup">
    <transition mode="out-in">
      <div v-if="stage === 1" key="1" class="main">
        <div class="info">
          <div class="welcome">
            <span>Welcome to Out.</span>
            <span>Since this is your first time, let's get you setup.</span>
          </div>
          <div class="instructions">
            <span>Which platforms do you create content on?</span>
          </div>
        </div>
        <div class="platforms">
          <UISelect
            v-model="youtubeSelected"
            label="Youtube"
            icon="logos:youtube-icon"
            class="platform"
          />
          <UISelect
            v-model="instagramSelected"
            label="Instagram"
            icon="skill-icons:instagram"
            class="platform"
            disabled
          />
          <UISelect
            v-model="tiktokSelected"
            label="TikTok"
            icon="logos:tiktok-icon"
            class="platform"
          />
        </div>
      </div>

      <div v-else-if="stage === 2" key="2" class="main">
        <div class="info">
          <div class="welcome">
            <span>Great!</span>
            <span
              >In order for Out to work, you'll need to connect your
              accounts.</span
            >
          </div>
          <div class="instructions">
            <span> Is this safe? </span>
            <UITooltip
              text="Connecting your social-media account to Out gives us permission to both download and upload content to your account. Out will never upload content without authorization from you. If you would like to unlink your account, you can do so on your dashboard."
            >
              <Icon name="material-symbols:info" style="color: #e4e4e4" />
            </UITooltip>
          </div>
        </div>
        <div class="platforms">
          <div
            v-if="youtubeSelected"
            class="connect-button"
            @click="connect('youtube')"
            :disabled="accountLimitReached"
          >
            <span v-if="!hasAccountType('youtube')">Connect Youtube</span>
            <span v-else>Connect Another</span>
            <Icon name="logos:youtube-icon" class="icon" dynamic />
          </div>
          <div
            v-if="instagramSelected"
            class="connect-button"
            @click="connect('instagram')"
            :disabled="accountLimitReached"
          >
            <span v-if="!hasAccountType('instagram')">Connect Instagram</span>
            <span v-else>Connect Another</span>
            <Icon name="skill-icons:instagram" class="icon" dynamic />
          </div>
          <div
            v-if="tiktokSelected"
            class="connect-button"
            @click="connect('tiktok')"
            :disabled="accountLimitReached"
          >
            <span v-if="!hasAccountType('tiktok')">Connect TikTok</span>
            <span v-else>Connect Another</span>
            <Icon name="logos:tiktok-icon" class="icon" dynamic />
          </div>
        </div>
      </div>

      <div v-else-if="stage === 3" key="3" class="main">
        <div class="info">
          <div class="welcome">
            <span>Since it's your first time!</span>
          </div>
          <div class="instructions">
            <span>
              Choose the account(s) that you want to
              <strong>import</strong> content from.
            </span>
          </div>
        </div>
        <div class="platforms">
          <template
            v-for="platform in ['YOUTUBE', 'INSTAGRAM', 'TIKTOK']"
            :key="platform"
          >
            <div v-if="hasAccountType(platform)" class="platform-column">
              <UISelect
                v-for="account in getAccountsForPlatform(platform)"
                :key="account?.id"
                v-model="account.import"
                blank
              >
                <div class="import-select">
                  <img
                    :src="account.data?.picture"
                    alt="account.data.name"
                    class="pfp"
                  />
                  <div class="connect-info">
                    <span>{{ account.data?.name }}</span>
                    <span>{{
                      account.data?.videoCount +
                      " " +
                      decidePlural(account.data?.videoCount, "Video", "Videos")
                    }}</span>
                  </div>
                  <div class="overlay">
                    <Icon
                      v-if="account?.type === 'YOUTUBE'"
                      name="logos:youtube-icon"
                      class="icon"
                      dynamic
                    />
                    <Icon
                      v-if="account?.type === 'INSTAGRAM'"
                      name="skill-icons:instagram"
                      class="icon"
                      dynamic
                    />
                    <Icon
                      v-if="account?.type === 'TIKTOK'"
                      name="logos:tiktok-icon"
                      class="icon"
                      dynamic
                    />
                  </div>
                </div>
              </UISelect>
            </div>
          </template>
        </div>
      </div>
      <div v-else-if="stage === 4" key="4" class="main">
        <div class="info">
          <div class="welcome">
            <span>Great! Is this correct?</span>
          </div>
        </div>
        <div class="summary">
          <ImportContentVisual
            :accounts="importAccounts"
            :videoCount="videosToImport.length ? videosToImport.length : undefined"
            class="import-content-visual"
          />
        </div>
      </div>
      <div v-else-if="stage === 5" key="5" class="main">
        <div class="info">
          <div class="welcome">
            <span>Modify your selection.</span>
          </div>
          <div class="instructions">
            <span>
              We noticed you're trying to import over {{ limits?.maxVideoCount }} videos from your selected accounts. Go back, or select specific videos to import.
            </span>
          </div>
        </div>
        <div class="import-selector">
          <VideoImportSelector
            :accounts="(importAccounts as any)"
            v-model="videosToImport"
            :limit="limits?.videosLeft || 50"
          />
        </div>
      </div>
    </transition>

    <div class="actions">
      <div class="left">
        <div class="video-count" v-if="limits?.maxAccountCount && stage < 3">
          <div class="fill" :style="{ width: fillPercentage }"></div>
          <div class="video-count-content">
            <span class="video-count-text">
              {{ accounts?.length || 0 }}/{{ limits?.maxAccountCount }} Accounts
            </span>
          </div>
        </div>
      <SelectedAccountsDisplay
        v-if="stage < 3"
        :accounts="accounts || []"
        label="Connected Accounts"
      />
      <SelectedAccountsDisplay
        v-if="stage === 3"
        :accounts="importAccounts"
        label="Selected Accounts"
      />
      <div v-if="stage === 5" class="video-count">
        {{ videosToImport.length }}/{{ limits?.videosLeft || 50 }} Videos Left
      </div>
      </div>
      <div class="continue-actions">
        <UIButton
          color="dark"
          class="next-button"
          :disabled="nextDisabled || importLoading"
          :loading="importLoading"
          @click="next"
        >
          {{ stage === 4 ? "Finish" : "Next" }}
        </UIButton>
        <span class="skip" @click="skipOnboarding"> Skip Onboarding </span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.video-count {
  padding: 4px 8px;
  border: 2px solid var(--opposite);
  background-color: var(--opposite2);
  border-radius: 6px;
  position: relative;

  .video-count-content {
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2;
    position: relative;
    .video-count-text {
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--text2);
    }
  }

  .fill {
    height: 100%;
    background-color: var(--opposite);
    transition: width 0.3s ease;
    position: absolute;
    top: 0;
    left: 0;
    border-radius: 6px;
    z-index: 1;
  }
}

.import-selector {
  width: 100%;
  height: 100%;
  overflow-y: auto;
}

.setup {
  padding: 70px 8rem 3rem 8rem;
  display: flex;
  justify-content: center;
  align-items: start;
  flex-direction: column;
  height: calc(100% - 70px);
  gap: 3rem;

  @media (max-width: 768px) {
    padding: 32px 0;
  }
}

.main {
  display: flex;
  justify-content: center;
  align-items: start;
  gap: 3rem;
  flex-direction: column;
  width: 100%;
  height: 100%;

  @media (max-width: 768px) {
    text-align: center;
  }

  .info {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: start;
    gap: 2rem;
    min-height: 160px;

    @media (max-width: 768px) {
      align-items: center;
    }

    .welcome {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: start;

      @media (max-width: 768px) {
        align-items: center;
      }

      span {
        color: var(--text);
        font-size: 1.8rem;
        font-weight: 600;
      }
    }

    .instructions {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 0.3rem;

      span {
        color: var(--text);
        font-family: Inter;
        font-size: 1.2rem;
        font-style: normal;
        font-weight: 500;
        line-height: normal;
      }
    }
  }

  .platforms {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 2rem;
    width: 100%;
    min-height: 210px;

    .platform {
      width: 13rem;
      height: 13rem;
    }

    @media (max-width: 768px) {
      flex-direction: column;
      gap: 1rem;
    }
  }

  .actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2rem;
    width: 100%;
    height: 65px;

    .left {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .continue-actions {
      display: flex;
      justify-content: center;
      align-items: end;
      flex-direction: column;
      gap: 0.7rem;
      align-self: end;
      margin-left: auto;

      @media (max-width: 768px) {
        align-self: center;
        margin: 0 auto;
        align-items: center;
      }

      .next-button {
        padding-left: 4rem;
        padding-right: 4rem;
      }

      .skip {
        color: var(--text);
        text-align: center;
        font-family: Inter;
        font-size: 10px;
        font-weight: 300;
        cursor: pointer;
      }
    }
  }

  .summary {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;

    .import-content-visual {
      min-width: 500px;
    }
  }
}

.import-select {
  display: flex;
  justify-content: start;
  align-items: center;
  flex-direction: row;
  gap: 1rem;
  position: relative;
  padding: 1.5rem 1.5rem;
  width: 100%;

  .pfp {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    object-fit: cover;
  }

  .connect-info {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;

    span {
      color: var(--text);
      font-family: Inter, sans-serif;
      font-size: 0.8rem;
      font-weight: 500;
    }
  }

  .overlay {
    position: absolute;
    top: 0.5rem;
    right: 1rem;
  }
}

.connect-button {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1.5rem 3rem;
  cursor: pointer;
  border-radius: 15px;
  border: 2px solid var(--border);
  background: var(--background);
  gap: 0.5rem;
  position: relative;

  span {
    color: var(--text);
    font-family: Inter, sans-serif;
    font-size: 0.8rem;
    font-weight: 500;
  }

  .icon {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
  }
}

.platform-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.v-enter-active,
.v-leave-active {
  transition: opacity 0.5s ease;
}

.v-enter-from,
.v-leave-to {
  opacity: 0;
}
</style>
