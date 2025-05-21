<script setup lang="ts">
const model = defineModel<boolean>();
const stage = ref(1);
const isSubmitting = ref(false);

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

const nuxtApp = useNuxtApp();

const { data: limits } = await useLazyFetch<any>(
  "/api/users/me/limits",
  {
    getCachedData(key) {
      return nuxtApp.payload.data[key] || nuxtApp.static.data[key];
    },
  },
);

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

const platforms = [
  {
    name: 'YouTube',
    icon: 'logos:youtube-icon',
    disabled: false
  },
  {
    name: 'Instagram',
    icon: 'skill-icons:instagram',
    disabled: false
  },
  {
    name: 'TikTok',
    icon: 'logos:tiktok-icon',
    disabled: false
  }
]

let popup: Window | null = null;
function connect(platform: any) {
  if (platform.disabled) return;
  const url = location.origin + `/link/${platform.name.toLowerCase()}`;

  popup = window.open(url, "popUpWindow", "width=600,height=600");
  popup?.focus();
}

const selectedAccounts = computed(() => {
  return accounts.value?.filter((account: any) => account.import);
});

function hasAccountType(platform: string) {
  return accounts.value?.some((account: any) => account.type === platform);
}

function getAccountsForPlatform(platform: string) {
  return accounts.value?.filter((account: any) => account.type === platform);
}

async function next() {
  if (stage.value === 2) {
    const totalVideoCount = selectedAccounts.value?.reduce(
      (acc: number, account: any) => acc + account.data.videoCount,
      0,
    ) || 0;

    if (totalVideoCount > (limits.value?.videosLeft || 50)) {
      stage.value = 4;
      return;
    }
  }

  if (stage.value === 4) {
    stage.value = 3;
    return;
  }

  stage.value++;
}

const videosToImport = ref<string[]>([]);

async function startImport() {
  if (isSubmitting.value) return;
  isSubmitting.value = true;

  const imports = selectedAccounts.value?.map(
    (account: any) => account.id,
  );
  if (!imports) {
    isSubmitting.value = false;
    return;
  }
  const tasks = [];

  try {
    for (const account of imports) {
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

    if (tasks.length > 0) {
      model.value = false;
      await navigateTo(`/dashboard/tasks/${tasks[0].id.replace('run_', '')}`);
    }
  } catch (error) {
    isSubmitting.value = false;
  }
}

const fillPercentage = computed(() => {
  if (limits.value?.maxAccountCount) {
    const percentage = ((accounts.value?.length || 0) / limits.value.maxAccountCount) * 100;
    return percentage > 0 ? `${percentage}%` : "0%";
  }
  return "0%";
});

const accountLimitReached = computed(() => {
  if (limits.value?.maxAccountCount && accounts.value?.length) {
    return accounts.value?.length >= limits.value.maxAccountCount;
  }
  return false;
});
</script>

<template>
  <UIModal v-model="model" @close="stage = 1">
    <div class="import-modal">
      <div class="top">
        <div class="left">
          <SelectedAccountsDisplay v-if="stage === 1" size="small" label="Connected Accounts" :accounts="accounts || []" />
          <SelectedAccountsDisplay v-if="stage === 2" size="small" label="Selected Accounts" :accounts="selectedAccounts || []" />
        </div>
        <div class="middle">
          <div class="stage-display">
            <span v-if="stage === 1" class="stage cur">1</span>
            <span v-else class="stage"></span>
            <span v-if="stage === 2 || stage === 4" class="stage cur">2</span>
            <span v-else class="stage"></span>
            <span v-if="stage === 3" class="stage cur">3</span>
            <span v-else class="stage"></span>
          </div>
        </div>
        <div class="right">
          <UIButton v-if="stage === 1" pill color="dark" :disabled="!accounts?.length" @click="next">Next</UIButton>
          <UIButton v-if="stage === 2" pill color="dark" :disabled="!selectedAccounts?.length" @click="next">Next</UIButton>
          <UIButton v-if="stage === 4" pill color="dark" :disabled="!videosToImport?.length" @click="next">Next</UIButton>
        </div>
      </div>
      <div v-if="stage === 1" class="stage-1">
        <div
          v-for="platform in platforms"
          :key="platform.name"
          class="connect-button"
          :class="{ disabled: platform.disabled || accountLimitReached }"
          @click="connect(platform)"
        >
          <span>Connect {{ platform.name }}</span>
          <Icon :name="platform.icon" class="icon" />
        </div>
      </div>
      <div v-else-if="stage === 2" class="stage-2">
        <template
          v-for="platform in platforms"
          :key="platform.name"
        >
          <div v-if="hasAccountType(platform.name.toUpperCase())" class="platform-column">
            <UISelect
              v-for="account in getAccountsForPlatform(platform.name.toUpperCase())"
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
      <div v-else-if="stage === 3" class="stage-3">
        <ImportContentVisual 
          :accounts="selectedAccounts"
          :videoCount="videosToImport.length ? videosToImport.length : undefined"
         />
      </div>
      <div v-else-if="stage === 4" class="stage-4">
        <VideoImportSelector
          v-if="selectedAccounts?.length"
          :accounts="selectedAccounts"
          :limit="limits?.videosLeft || 50"
          v-model="videosToImport"
        />
      </div>
      <div class="bottom">
        <div v-if="stage === 1 && limits?.maxAccountCount" class="limits">
          <div class="video-count">
            <div class="fill" :style="{ width: fillPercentage }"></div>
            <div class="video-count-content">
              <span class="video-count-text">
                {{ accounts?.length || 0 }}/{{ limits?.maxAccountCount }} Accounts
              </span>
            </div>
          </div>
        </div>
        <span v-if="stage === 1" class="disclaimer">
          Select and connect accounts you want to link to your Out account.
        </span>
        <span v-if="stage === 2" class="disclaimer">
          Select and import videos from your connected accounts.
        </span>
        <div v-if="stage === 3">
          <UIButton color="dark" :loading="isSubmitting" :disabled="isSubmitting" @click="startImport">Start Import</UIButton>
        </div>
        <div v-if="stage === 4" class="disclaimer">
          Your selected accounts total to over {{ limits?.maxVideoCount || 50 }} videos. You currently have <strong>{{ (limits?.videosLeft || 50) - videosToImport.length }}</strong> remaining imports.
        </div>
      </div>
    </div>
  </UIModal>
</template>

<style scoped lang="scss">
.import-modal {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  padding: 24px;
  overflow: hidden;

  .top {
    display: flex;
    justify-content: space-between;
    width: 100%;
    min-height: 54px;

    .left {
      width: 100%;
      display: flex;
      justify-content: flex-start;
    }

    .middle {
      width: 100%;
      display: flex;
      justify-content: center;
      height: 60%;
    }

    .right {
      width: 100%;
      display: flex;
      justify-content: flex-end;
      height: 70%;

      button {
        font-size: 0.8rem;
        width: 100px;
      }
    }
  }

  .bottom {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    gap: 32px;

    .disclaimer {
      font-weight: 300;
      font-size: 0.7rem;
      color: var(--text);
    }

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
  }
}

@media screen and (max-width: 470px) {
  .import-modal {
    .top {
      flex-direction: column;
      gap: 0.5rem;
      align-items: center;
      justify-content: center;

      .left {
        justify-content: center;
      }

      .middle {
        justify-content: center;
      }

      .right {
        justify-content: center;
      }
    }
  }
}

.stage-1 {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 16px;

  .connect-button {
    width: calc(50% - 8px);
  }
}

@media screen and (max-width: 800px) {
  .stage-1 {
    .connect-button {
      width: 100%;
    }
  }
}

.stage-2 {
  display: flex;
  justify-content: center;
  gap: 16px;
}

.stage-3 {
  height: 100%;
  width: 100%;
  margin: 30px 0;
  display: flex;
  justify-content: center;
  align-items: center;

  .import-visual {
    height: 100%;
  }
}

.stage-4 {
  width: 100%;
  height: 100%;
  overflow-y: auto;
}

.platform-column {
  display: flex;
  flex-direction: column;
  gap: 16px;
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

.stage-display {
  display: flex;
  gap: 4px;
  padding: 8px;
  background-color: var(--opposite);
  border-radius: 100vh;
  justify-content: center;
  align-items: center;
  height: 100%;
  .stage {
    &.cur {
      width: 18px;
      height: 18px;
      background-color: var(--background);
      border-radius: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 0.6rem;
      font-weight: 600;
      border: none;
    }

    width: 11px;
    height: 11px;
    border-radius: 100%;
    border: 2px solid var(--opposite2);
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

  &.disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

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
</style>
