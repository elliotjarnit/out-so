<script setup lang="ts">
import decidePlural from "../composables/decidePlural";

const props = defineProps<{
  accounts: {
    type: 'tiktok' | 'youtube' | 'instagram';
    data: {
      name: string;
      picture: string;
      videoCount: number;
    }
  }[];
}>();

const totalVideos = props.accounts.reduce((acc, account) => acc + account.data.videoCount, 0);
const totalAccounts = props.accounts.length;

const getIconForPlatform = (platform: 'tiktok' | 'youtube' | 'instagram') => {
  switch (platform) {
    case 'tiktok':
      return 'logos:youtube-icon';
    case 'youtube':
      return 'logos:tiktok-icon';
    case 'instagram':
      return 'skill-icons:instagram';
  }
}
</script>

<template>
  <div class="import-visual">
    <div class="dot-array top-left" />
    <div class="content">
      <div class="import-from">
        <div class="account" v-for="account in props.accounts" :key="account.data.name">
          <img :src="account.data.picture" alt="Profile picture" class="pfp">
          <Icon :name="getIconForPlatform(account.type)" class="platform-icon" />
        </div>
      </div>
      <div class="lines">
        <div class="lines-down">
          <div class="line" :class="{'long': (totalAccounts % 2) !== 0 && (index + 1) === Math.ceil(totalAccounts / 2)}" v-for="(account, index) in props.accounts" :key="account.data.name">
            <div class="line-down" />
          </div>
        </div>
        <div class="lines-across" v-if="totalAccounts !== 1">
          <div class="line-across" />
        </div>
        <div class="lines-down lines-last" v-if="totalAccounts % 2 === 0">
          <div class="line">
            <div class="line-down" />
          </div>
        </div>
      </div>
      <div class="summary">
        <img src="~/assets/logo/small-dark.png" alt="Out.so logo" />
        <div class="total">
          <span class="large">{{ totalVideos + ' ' + decidePlural(totalVideos, 'Video', 'Videos')}}</span>
          <span class="large">{{ totalAccounts + ' ' + decidePlural(totalAccounts, 'Account', 'Accounts') }}</span>
        </div>
        <span class="small">Will be imported onto your Out.so account.</span>
      </div>
    </div>
    <div class="dot-array bottom-right" />
  </div>
</template>

<style scoped lang="scss">
.import-visual {
  border: 2px solid #D2D2D2;
  border-radius: 36px;
  position: relative;

  .dot-array {
    background: transparent;
    background-image: radial-gradient(#D2D6DB 1px, transparent 0);
    background-size: 6px 6px;
    background-position: -19px -19px;
    width: 9rem;
    height: 4rem;
    position: absolute;

    &.top-left {
      top: 0;
      left: 0;
      transform: translateX(-25px) translateY(-25px);
    }

    &.bottom-right {
      bottom: 0;
      right: 0;
      transform: rotate(90deg) translateY(calc(-2.5rem - 25px)) translateX(calc(-2.5rem + 25px));
    }
  }

  .content {
    padding: 3rem;
    gap: 1rem;
    display: flex;
    flex-direction: column;

    .import-from {
      display: flex;
      gap: 2rem;
      justify-content: center;

      .account {
        width: 70px;
        height: 70px;
        position: relative;

        .pfp {
          border-radius: 50%;
          width: 70px;
          height: 70px;
        }

        .platform-icon {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 23px;
          height: 23px;
          display: block;
        }
      }
    }

    .lines {
      position: relative;

      .lines-down {
        display: flex;
        gap: 2rem;
        justify-content: center;

        .line {
          height: 30px;
          position: relative;
          width: 70px;

          display: flex;
          justify-content: center;

          .line-down {
            width: 10px;
            height: 100%;
            border-radius: 5px;
            border: 2px solid black;
            position: absolute;
            bottom: 0;
          }

          &.long {
            height: 80px;
          }
        }
      }

      .lines-across {
        width: 100%;
        height: 10px;
        padding: 0 30px;
        position: absolute;
        top: 20px;

        .line-across {
          width: 100%;
          height: 100%;
          border-radius: 5px;
          border: 2px solid black;
        }
      }

      .lines-last {
        margin-top: -10px;

        .line {
          height: 50px;
        }
      }
    }

    .summary {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      align-items: center;

      img {
        width: 20px;
        height: 20px;
      }

      .total {
        display: flex;
        flex-direction: column;
      }

      .large {
        font-size: 1.3rem;
        font-weight: 500;
      }

      .small {
        font-size: 0.6rem;
      }
    }
  }
}
</style>
