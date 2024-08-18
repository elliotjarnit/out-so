<script setup lang="ts">
definePageMeta({
  layout: 'simple',
})

const user = useUser();
const router = useRouter();
const accounts = ref<any[]>([]);

// if (user.value?.) {
//   router.push('/dashboard');
// }

const stage = ref(1);
const youtubeSelected = ref(false);
const instagramSelected = ref(false);
const tiktokSelected = ref(false);

let popup: Window | null = null;

onMounted(() => {
  window.addEventListener('message', (event)=> {
    console.log(event)
    const data = event.data;
    if (data?.type === 'account-linked') {
      popup?.close();

      accounts.value.push({
        type: data.provider,
        data: data.data
      })
    }
  });
});

function connect(platform: 'tiktok' | 'instagram' | 'youtube') {
  const url = location.origin + `/link/${platform}`;

  popup = window.open(url, 'popUpWindow', 'width=600,height=600');
  popup?.focus();
}

function hasAccountType(platform: string) {
  return accounts.value.some(account => account.type === platform);
}
</script>

<template>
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
      <div class="actions">
        <div class="continue-actions">
          <UIButton
            color="dark"
            class="next-button"
            @click="stage++"
            :disabled="!youtubeSelected && !instagramSelected && !tiktokSelected"
          >Next</UIButton>
          <span class="skip">
            Skip Onboarding
          </span>
        </div>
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
          <span v-if="!accounts?.youtube">Connect Youtube</span>
          <span v-else>Connect Another</span>
          <Icon name="logos:youtube-icon" class="icon" dynamic />
        </div>
        <div class="connect-button" @click="connect('instagram')" v-if="instagramSelected">
          <span v-if="!accounts?.instagram">Connect Instagram</span>
          <span v-else>Connect Another</span>>
          <Icon name="skill-icons:instagram" class="icon" dynamic />
        </div>
        <div class="connect-button" @click="connect('tiktok')"  v-if="tiktokSelected">
          <span v-if="!accounts?.tiktok">Connect TikTok</span>
          <span v-else>Connect Another</span>
          <Icon name="logos:tiktok-icon" class="icon" dynamic />
        </div>
      </div>
      <div class="actions">
        <div class="connected-accounts" v-if="accounts.length > 0">
          <span>Connected Accounts</span>
          <div class="connected-accounts-list">
            <div v-for="account in accounts" :key="account.type" class="connected-account">
              <img :src="account.data.picture" alt="account.data.name" />
            </div>
          </div>
        </div>
        <div class="continue-actions">
          <UIButton
            color="dark"
            class="next-button"
            @click="stage++"
            :disabled="accounts.length === 0"
          >
            Next
          </UIButton>
          <span class="skip">
            Skip Onboarding
          </span>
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
            Choose the account(s) that you want to import content from.
          </span>
        </div>
      </div>
      <div class="platforms">
        <template v-for="platform in ['youtube', 'instagram', 'tiktok']">
          <div class="platform-column" v-if="hasAccountType(platform)">
            <div class="connect-button" @click="connect('youtube')" v-if="youtubeSelected">
              <span v-if="!accounts?.youtube">Connect Youtube</span>
              <span v-else>Connect Another</span>
              <Icon name="logos:youtube-icon" class="icon" dynamic />
            </div>
          </div>
        </template>
      </div>
      <div class="actions">
        <div class="connected-accounts" v-if="accounts.length > 0">
          <span>Connected Accounts</span>
          <div class="connected-accounts-list">
            <div v-for="account in accounts" :key="account.type" class="connected-account">
              <img :src="account.data.picture" alt="account.data.name" />
            </div>
          </div>
        </div>
        <div class="continue-actions">
          <UIButton
            color="dark"
            class="next-button"
            @click="stage++"
            :disabled="accounts.length === 0"
          >
            Next
          </UIButton>
          <span class="skip">
            Skip Onboarding
          </span>
        </div>
      </div>
    </div>
  </transition>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  justify-content: center;
  align-items: start;
  height: 100%;
  gap: 3rem;
  flex-direction: column;
  padding: 0 8rem;

  .info {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: start;
    gap: 2rem;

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
        font-family: Inter;
        font-size: 1rem;
        font-weight: 500;
      }

      .connected-accounts-list {
        width: 100%;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        margin-left: -3px;

        .connected-account {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          overflow: hidden;
          border: 3px solid #EDEDED;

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
