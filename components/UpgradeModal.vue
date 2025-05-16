<script setup lang="ts">
const model = defineModel<boolean>({
    default: true
});

const selection = ref<'yearly' | 'monthly'>('yearly');

const auth = useAuth();
const session = await useUserSession();

async function upgrade() {
  if (!session.value || !session.value.user) {
    return navigateTo("/get-started");
  }

  await auth.subscription.upgrade({
    plan: "creator",
    successUrl: "/dashboard",
    cancelUrl: "/dashboard",
    annual: selection.value === "yearly",
  });
}
</script>

<template>
    <UIModal v-model="model" no-padding style="padding: 0;">
        <div class="upgrade-modal">
            <IconUpgradeModalStars class="background" />
            <div class="upgrade-incentives">
                <img class="dark-logo" src="~/assets/logo/small-dark.png" alt="Out.so logo" />
                <img class="light-logo" src="~/assets/logo/small-light.png" alt="Out.so logo" />
                <h1>Upgrade to Creator</h1>
                <span><IconCheckCircle/> Unlimited Accounts</span>
                <span><IconCheckCircle/> 1000 Stored Videos</span>
                <span><IconCheckCircle/> Unlimited Monthly Uploads</span>
                <span><IconCheckCircle/> Automatic Video Syncing</span>
                <span><IconCheckCircle/> Quick Video Scheduling</span>
                <span><IconCheckCircle/> Premium Upload Priority</span>
            </div>
            <div class="upgrade-options">
                <button
                    class="upgrade-button"
                    :class="{selected: selection === 'yearly'}"
                    @click="selection = 'yearly'"
                >
                    <div class="selection-circle"></div>
                    <span class="term">Yearly</span>
                    <div class="upsell">
                        BEST VALUE
                    </div>
                    <span class="price">
                        <span>$</span>
                        <span class="number">7.99</span>
                        <span>USD /mo</span>
                    </span>
                </button>
                <button
                    class="upgrade-button"
                    :class="{selected: selection === 'monthly'}"
                    @click="selection = 'monthly'"
                >
                    <div class="selection-circle"></div>
                    <span class="term">Monthly</span>
                    <span class="price">
                        <span>$</span>
                        <span class="number">9.99</span>
                        <span>USD /mo</span>
                    </span>
                </button>
                <UIButton color="dark" @click="upgrade">
                    Upgrade
                </UIButton>
            </div>
        </div>
    </UIModal>
</template>

<style lang="scss" scoped>
.upgrade-modal {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    background: linear-gradient(180deg,rgba(13, 13, 13, 1) 0%, rgba(255, 255, 255, 1) 65%, rgba(255, 255, 255, 1) 100%);
}

.background {
    position: absolute;
    width: 85%;
    top: 43px;
    left: 50%;
    transform: translateX(-50%);
}

.upgrade-incentives {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    padding: 32px;
    gap: 8px;

    img {
        width: 16px;
        height: 16px;
    }

    h1 {
        color: var(--background) !important;
        font-size: 1.8rem;
        margin: 16px 0;
    }
    
    span {
        color: var(--background) !important;

        svg {
            display: none;
        }
    }
}

.upgrade-options {
    display: flex;
    flex-direction: column;
    width: 100%;
    padding: 32px 48px 0 48px;
    gap: 16px;

    .upgrade-button {
        border-radius: 12px;
        border: 2px solid var(--border);
        background-color: var(--background);
        height: 70px;
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 0 16px;
        cursor: pointer;
        transition: 0.1s linear all;

        &.selected {
            border-color: var(--opposite);

            .selection-circle {
                border: 3px solid var(--opposite);
            }
        }

        .selection-circle {
            border-radius: 50%;
            width: 14px;
            height: 14px;
            border: 1px solid var(--border);
        }

        .term {
            font-size: 1.1rem;
            font-weight: 500;
        }

        .upsell {
            background-color: var(--opposite);
            color: var(--background);
            font-size: 0.6rem;
            font-weight: 600;
            padding: 2px 4px;
            border-radius: 4px;
        }

        .price {
            margin-left: auto;
            display: flex;
            align-items: center;
            font-size: 0.7rem;
            font-weight: 500;
            gap: 2px;

            .number {
                font-size: 0.95rem;
            }
        }
    }

    button {
        height: 60px;
        font-size: 1rem !important;
        font-weight: 600 !important;
    }
}
</style>