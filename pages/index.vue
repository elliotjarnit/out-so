<script setup lang="ts">
import SmallColorLogo from '~/assets/logo/small-color.svg';

const user = useSupabaseUser();
const supabase = useSupabaseClient();

async function logout() {
  await supabase.auth.signOut();
}
</script>

<template>
  <div class="main">
    <div class="landing">
      <div class="slogan">
        <span class="slogan-text">
          Get content <span class="gradient-text">out</span>
        </span>
        <span class="slogan-text">
          s
          <SmallColorLogo id="out-logo-small-color" :filled="false" />
          you don't have to worry
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.main {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  gap: 1rem;
  flex-direction: column;
}

.landing {
  .slogan {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    gap: 5px;
    flex-direction: column;

    .slogan-text {
      color: #000;
      text-align: center;
      font-family: Inter, sans-serif;
      font-size: 70px;
      font-style: normal;
      font-weight: 700;
      line-height: normal;

      // Inline
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 6px;
    }

    .gradient-text {
      background: url('~/assets/out-gradient.png') lightgray 50% / cover no-repeat;
      mix-blend-mode: lighten;
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }

    #out-logo-small-color {
      width: 50px;
      height: 50px;
      margin-top: 10px;
    }
  }
}
</style>
