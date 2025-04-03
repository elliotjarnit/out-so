<script setup lang="ts">
const props = defineProps<{
  accounts?: Provider[];
  videoCount?: number;
}>();

const totalVideos = computed(() => {
  if (props.videoCount) return props.videoCount;
  return props.accounts?.reduce((acc, account) => acc + account.data?.videoCount, 0) || 0
});
const totalAccounts = computed(() => props.accounts?.length || 0);
</script>

<template>
  <div class="import-visual">
    <div class="dot-array top-left"></div>
    <div class="content">
      <div class="import-from">
        <div class="import-from-accounts">
          <PlatformCircle v-for="account in props.accounts" :key="account.data?.name" class="account" :picture="account.data?.picture" :type="account.type" />
          <div class="lines">
            <div class="lines-down">
              <div v-for="(account, index) in props.accounts" class="line" :class="{'long': (totalAccounts % 2) !== 0 && (index + 1) === Math.ceil(totalAccounts / 2)}" :key="account.data?.name">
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
        </div>
      </div>
      <div class="summary">
        <img class="light-logo" src="~/assets/logo/small-dark.png" alt="Out.so logo" />
        <img class="dark-logo" src="~/assets/logo/small-light.png" alt="Out.so logo" />
        <div class="total">
          <span class="large">{{ totalVideos + ' ' + decidePlural(totalVideos, 'Video', 'Videos')}}</span>
          <span class="large">{{ totalAccounts + ' ' + decidePlural(totalAccounts, 'Account', 'Accounts') }}</span>
        </div>
        <span class="small">Will be imported onto your Out.so account.</span>
      </div>
    </div>
    <div class="dot-array bottom-right"></div>
  </div>
</template>

<style scoped lang="scss">
.import-visual {
  border: 2px solid var(--border);
  border-radius: 36px;
  position: relative;
  aspect-ratio: 1;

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
    height: 100%;
    justify-content: center;

    .import-from {
      display: flex;
      justify-content: center;

      .import-from-accounts {
        display: flex;
        gap: 32px;
      }
    }

    .summary {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      align-items: center;
      margin-top: 96px;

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

.lines {
  position: absolute;
  transform: translateY(calc(100% + 16px));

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
        border: 2px solid var(--opposite);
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
      border: 2px solid var(--opposite);
    }
  }

  .lines-last {
    margin-top: -10px;

    .line {
      height: 50px;
    }
  }
}
</style>
