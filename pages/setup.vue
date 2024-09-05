<script setup lang="ts">
definePageMeta({
  layout: 'simple',
})

const user = useUser();

const stage = ref(1);
// const stage = ref(4);
const youtubeSelected = ref(false);
const instagramSelected = ref(false);
const tiktokSelected = ref(false);

const importLoading = ref(false);

const { data: accounts } = await useAuthedFetch('/api/users/me/linked-accounts?videoCount=true', {
  transform: (data) => {
    if (data.length > 0) {
      return data;
    }
    return [];
  }
});

// const accounts = ref([{
//   type: 'youtube',
//   data: {
//     name: "Swiftzerr",
//     picture: "https://yt3.ggpht.com/vtV8e_FdkF2XSy_woaM_tP70X4rvXiZmH1vu6Xdovh6r4qWHY4bDpgRQvEvWAA29jQfhdm4lQA=s88-c-k-c0x00ffffff-no-rj",
//     videoCount: 3
//   },
//   import: true
// }]);



// if (user.value?.) {
//   router.push('/dashboard');
// }



let popup: Window | null = null;

onMounted(() => {
  window.addEventListener('message', (event)=> {
    console.log(event)
    const data = event.data;
    if (data?.type === 'account-linked') {
      popup?.close();

      accounts.value.push({
        type: data.provider,
        data: data.data,
        id: data.id,
        import: false
      })
    }
  });
});

const importAccounts = computed(() => {
  return accounts.value?.filter((account: any) => account.import);
});

function connect(platform: 'tiktok' | 'instagram' | 'youtube') {
  const url = location.origin + `/link/${platform}`;

  popup = window.open(url, 'popUpWindow', 'width=600,height=600');
  popup?.focus();
}

function hasAccountType(platform: string) {
  return accounts.value?.some((account: any) => account.type === platform);
}

function getAccountsForPlatform(platform: string) {
  return accounts.value?.filter((account: any) => account.type === platform);
}

async function skipOnboarding() {
  await navigateTo('/dashboard/videos')
}

const nextDisabled = computed(() => {
  if (stage.value === 1) {
    return !(youtubeSelected.value || instagramSelected.value || tiktokSelected.value);
  } else if (stage.value === 2) {
    return accounts.value?.length === 0;
  } else if (stage.value === 3) {
    return importAccounts.value?.length === 0;
  }
  return false;
});

async function startImport() {
  const selectedAccounts = importAccounts.value.map((account: any) => account.id);
  const tasks = [];

  for (const account of selectedAccounts) {
    const importTask = await fetchWithAuth('/api/tasks/import', {
      method: 'POST',
      body: JSON.stringify({
        id: account
      })
    });

    if (importTask.error) {
      console.error('Failed to start import task');
      throw new Error('Failed to start import task');
    }

    tasks.push(importTask.data.id);
  }

  return tasks
}

async function next() {
  if (nextDisabled.value) {
    return;
  }

  if (stage.value === 4) {
    importLoading.value = true;
    try {
      await startImport();
    } catch (e) {
      console.error(e);
      importLoading.value = false;
      return;
    }
    importLoading.value = false;
    await navigateTo('/dashboard/videos')
    return;
  }

  stage.value++;
}

</script>

<template>
  <div class="setup">
    <transition mode="out-in">
      <div class="main" key=1 v-if="stage === 1">
        <div class="info">
          <div class="welcome">
            <span>Welcome to Out.</span>
            <span>Since this is your first time, let’s get you setup.</span>
          </div>
          <div class="instructions">
            <span>Which platforms do you create content on?</span>
          </div>
        </div>
        <div class="platforms">
          <UISelect label="Youtube" icon="logos:youtube-icon" class="platform" v-model="youtubeSelected" />
          <UISelect label="Instagram" icon="skill-icons:instagram" class="platform" v-model="instagramSelected" />
          <UISelect label="TikTok" icon="logos:tiktok-icon" class="platform" v-model="tiktokSelected" />
        </div>
      </div>

      <div class="main" key=2 v-else-if="stage === 2">
        <div class="info">
          <div class="welcome">
            <span>Great!</span>
            <span>In order for Out to work, you’ll need to connect your accounts.</span>
          </div>
          <div class="instructions">
            <span>
              Is this safe?
            </span>
            <Icon name="material-symbols:info" style="color: #E4E4E4;" />
          </div>
        </div>
        <div class="platforms">
          <div class="connect-button" @click="connect('youtube')" v-if="youtubeSelected">
            <span v-if="!hasAccountType('youtube')">Connect Youtube</span>
            <span v-else>Connect Another</span>
            <Icon name="logos:youtube-icon" class="icon" dynamic />
          </div>
          <div class="connect-button" @click="connect('instagram')" v-if="instagramSelected">
            <span v-if="!hasAccountType('instagram')">Connect Instagram</span>
            <span v-else>Connect Another</span>
            <Icon name="skill-icons:instagram" class="icon" dynamic />
          </div>
          <div class="connect-button" @click="connect('tiktok')"  v-if="tiktokSelected">
            <span v-if="!hasAccountType('tiktok')">Connect TikTok</span>
            <span v-else>Connect Another</span>
            <Icon name="logos:tiktok-icon" class="icon" dynamic />
          </div>
        </div>
      </div>

      <div class="main" key=3 v-else-if="stage === 3">
        <div class="info">
          <div class="welcome">
            <span>Since it’s your first time!</span>
          </div>
          <div class="instructions">
            <span>
              Choose the account(s) that you want to <strong>import</strong> content from.
            </span>
          </div>
        </div>
        <div class="platforms">
          <template v-for="platform in ['youtube', 'instagram', 'tiktok']">
            <div class="platform-column" v-if="hasAccountType(platform)">
              <UISelect v-for="account in getAccountsForPlatform(platform)" :blank="true" v-model="account.import">
                <div class="import-select">
                  <img :src="account.data.picture" alt="account.data.name" class="pfp" />
                  <div class="connect-info">
                    <span>{{ account.data.name }}</span>
                    <span>{{ account.data.videoCount + ' ' + decidePlural(account.data.videoCount, 'Video', 'Videos') }}</span>
                  </div>
                  <div class="overlay">
                    <Icon name="logos:youtube-icon" class="icon" dynamic v-if="account.type === 'youtube'" />
                    <Icon name="skill-icons:instagram" class="icon" dynamic v-if="account.type === 'instagram'" />
                    <Icon name="logos:tiktok-icon" class="icon" dynamic v-if="account.type === 'tiktok'" />
                  </div>
                </div>
              </UISelect>
            </div>
          </template>
        </div>
      </div>
      <div class="main" key=4 v-else-if="stage === 4">
        <div class="info">
          <div class="welcome">
            <span>Great! Is this correct?</span>
          </div>
        </div>
        <div class="summary">
          <ImportContentVisual :accounts="importAccounts" class="import-content-visual" />
        </div>
      </div>
    </transition>

    <div class="actions">
      <div class="connected-accounts" v-if="accounts?.length > 0 && stage < 3">
        <span>Connected Accounts</span>
        <div class="connected-accounts-list">
          <div v-for="account in accounts" :key="account.type" class="connected-account">
            <img :src="account.data.picture" alt="account.data.name" />
          </div>
        </div>
      </div>
      <div class="connected-accounts" v-else-if="importAccounts?.length > 0 && stage === 3">
        <span>Selected Accounts</span>
        <div class="connected-accounts-list">
          <div v-for="account in importAccounts" :key="account.type" class="connected-account">
            <img :src="account.data.picture" alt="account.data.name" />
          </div>
        </div>
      </div>
      <div class="continue-actions">
        <UIButton
          color="dark"
          class="next-button"
          @click="next"
          :disabled="nextDisabled"
          :loading="importLoading"
        >
          {{ stage === 4 ? 'Finish' : 'Next' }}
        </UIButton>
        <span class="skip" @click="skipOnboarding">
          Skip Onboarding
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">

.setup {
  padding: 0 8rem;
  display: flex;
  justify-content: center;
  align-items: start;
  flex-direction: column;
  height: 100%;
  gap: 3rem;
  padding-bottom: 3rem;
}

.main {
  display: flex;
  justify-content: center;
  align-items: start;
  gap: 3rem;
  flex-direction: column;
  width: 100%;
  height: 100%;

  .info {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: start;
    gap: 2rem;
    min-height: 160px;

    .welcome {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: start;

      span {
        color: #000;
        font-family: Inter;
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
        color: #000;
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
  }

  .actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2rem;
    width: 100%;
    height: 65px;

    .continue-actions {
      display: flex;
      justify-content: center;
      align-items: end;
      flex-direction: column;
      gap: 0.7rem;
      align-self: end;
      margin-left: auto;

      .next-button {
        padding-left: 4rem;
        padding-right: 4rem;
      }

      .skip {
        color: #000;
        text-align: center;
        font-family: Inter;
        font-size: 10px;
        font-weight: 300;
        cursor: pointer;
      }
    }

    .connected-accounts {
      display: flex;
      justify-content: center;
      align-items: center;
      flex-direction: column;
      gap: 0.5rem;

      span {
        color: #000;
        font-size: 0.9rem;
        font-weight: 500;
      }

      .connected-accounts-list {
        width: 100%;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        margin-left: -3px;

        .connected-account {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          overflow: hidden;
          border: 3px solid rgb(255, 255, 255);

          &:not(:first-child) {
            margin-left: -1rem;
          }

          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        }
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
  justify-content: center;
  align-items: center;
  flex-direction: row;
  gap: 1rem;
  position: relative;
  padding: 1.5rem 1.5rem;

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
      color: #000;
      font-family: Inter,sans-serif;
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
  border: 2px solid #EDEDED;
  background: #FFF;
  gap: 0.5rem;
  position: relative;

  span {
    color: #000;
    font-family: Inter,sans-serif;
    font-size: 0.8rem;
    font-weight: 500;
  }

  .icon {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
  }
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
