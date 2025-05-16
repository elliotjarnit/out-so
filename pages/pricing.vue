<script setup lang="ts">
const slideRightPaths: string[] = ['/features', '/about'];
const slideLeftPaths: string[] = ['/'];

definePageMeta({
  colorMode: "light",
  pageTransition: {
    name: 'slide-right',
    mode: 'out-in'
  },
  middleware (to, from) {
    if (to.meta.pageTransition && typeof to.meta.pageTransition !== 'boolean') {
      console.log(from.path)
      if (slideLeftPaths.includes(from.path)) {
        to.meta.pageTransition.name = 'slide-left'
        from.meta.pageTransition = {
          name: 'slide-left',
          mode: 'out-in'
        }
      } else if (slideRightPaths.includes(from.path)) {
        to.meta.pageTransition.name = 'slide-right'
        from.meta.pageTransition = {
          name: 'slide-right',
          mode: 'out-in'
        }
      } else {
        to.meta.pageTransition = false;
      }
    }
  }
});

const term = ref<"monthly" | "yearly">("yearly");
const auth = useAuth();
const session = await useUserSession();

async function redirectToStripe() {
  if (!session.value || !session.value.user) {
    return navigateTo("/get-started");
  }

  await auth.subscription.upgrade({
    plan: "creator",
    successUrl: "/dashboard",
    cancelUrl: "/pricing",
    annual: term.value === "yearly",
  });
}
</script>

<template>
  <div class="main">
    <div class="upgrade">
      <span class="title"
        >Upgrade so you can get the most out of your content.</span
      >
      <div class="pricing">
        <div class="term-selector">
          <button
            class="term-button"
            :class="{ selected: term === 'monthly' }"
            @click="term = 'monthly'"
          >
            Monthly
          </button>
          <button
            class="term-button"
            :class="{ selected: term === 'yearly' }"
            @click="term = 'yearly'"
          >
            Yearly
            <img src="~/assets/landing/stars.png" alt="Stars" />
          </button>
        </div>
        <div class="plans">
          <div class="plan">
            <div class="plan-content">
              <span class="name">Free</span>
              <div class="price-section">
                <span class="price">$0</span>
                <span class="term">/month</span>
              </div>
              <div v-if="term === 'yearly'" class="billed">
                (billed annually)
              </div>
              <button
                class="upgrade-button"
                @click="navigateTo('/get-started')"
              >
                Get Started
              </button>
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
                <div class="feature">
                  <IconXCircle />
                  1080p Video Quality
                </div>
                <div class="feature">
                  <IconXCircle />
                  Manual Video Syncing
                </div>
                <div class="feature">
                  <IconXCircle />
                  Manual Video Scheduling
                </div>
              </div>
            </div>
          </div>
          <div class="plan red">
            <div class="overlay">
              Loved by creators
              <img src="~/assets/landing/creators-pfps.png" alt="Creators" />
            </div>
            <div class="plan-content">
              <span class="name">Creator</span>
              <div class="price-section">
                <span class="price crossed-out">{{
                  term === "monthly" ? "$20" : "$16"
                }}</span>
                <span class="price">{{
                  term === "monthly" ? "$10" : "$8"
                }}</span>
                <span class="term">/month</span>
              </div>
              <div v-if="term === 'yearly'" class="billed">
                (billed annually)
              </div>
              <button class="upgrade-button red" @click="redirectToStripe">
                Get Started
              </button>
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
                  4K Video Quality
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
                  Early Access to New Features
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="enterprise">
        <img
          src="~/assets/landing/team-of-creators.png"
          alt="Team of Creators"
        />
        <button
          class="upgrade-button red"
          @click="window.location.href = 'mailto:teams@out.so'"
        >
          Get in Contact
        </button>
      </div>
      <div class="faq">
        <img src="~/assets/logo/small-dark.png" alt="Logo" class="light-logo" />
        <img src="~/assets/logo/small-light.png" alt="Logo" class="dark-logo" />
        <span class="title">Frequently Asked Questions</span>
        <div class="questions">
          <div class="question">
            <span class="question-text"
              >What’s the difference between the free and creator plan?</span
            >
            <span class="answer">
              Free is still usable, our creator plan is just for those who
              produce content at a larger scale. Free users still have access to
              all of our general features!
            </span>
          </div>
          <div class="question">
            <span class="question-text"
              >Can I cancel my subscription at any time?</span
            >
            <span class="answer">
              Yes, you can cancel your creator plan at any time! Out will still
              store all videos previously imported for up to 3 months after your
              subscription ends. You can still export and download your videos
              at any time during this period.
            </span>
          </div>
          <div class="question">
            <span class="question-text">What if I have a bigger team?</span>
            <span class="answer">
              We offer a specialized plan for creator teams! Get in contact with
              us above.
            </span>
          </div>
          <div class="question">
            <span class="question-text">What forms of payment can I use?</span>
            <span class="answer">
              We use Stripe to process all transactions for our plans. This
              includes all major credit cards.
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.main {
  margin-top: 70px;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;

  .upgrade {
    padding: 64px 32px;
    min-height: 100vh;
    display: flex;
    justify-content: start;
    align-items: center;
    flex-direction: column;
    width: 750px;
    gap: 48px;

    .title {
      font-size: 1.8rem;
      font-weight: 600;
      color: var(--text);
      text-align: center;
      width: 70%;
    }
  }
}

.enterprise {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 400px;

  img {
    width: 100%;
    height: auto;
  }

  .upgrade-button {
    width: 100%;
    margin-top: -20px;
    padding-top: 10px;
    padding-bottom: 10px;
  }
}

.faq {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: 100%;
  margin-top: 48px;

  img {
    width: 25px;
    height: auto;
  }

  .title {
    font-size: 2rem !important;
    font-weight: 700 !important;
  }

  .questions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: 24px;
    margin-top: 24px;

    .question:nth-child(odd) {
      margin-right: 28px;
    }

    .question:nth-child(even) {
      margin-left: 28px;
    }

    .question {
      display: flex;
      flex-direction: column;
      gap: 8px;

      .question-text {
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--text);
      }

      .answer {
        font-size: 0.8rem;
        font-weight: 400;
        color: var(--opposite2);
      }
    }
  }
}

.pricing {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;

  .term-selector {
    display: flex;
    justify-content: start;
    align-items: center;
    padding: 6px;
    border: 2px solid var(--border);
    border-radius: 50vh;
    width: fit-content;
    gap: 2px;

    .term-button {
      background: none;
      font-size: 0.8rem;
      padding: 4px 16px;
      border: none;
      cursor: pointer;
      border-radius: 50vh;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 4px;

      img {
        width: auto;
        height: 16px;
      }

      &.selected {
        background-color: #f24b41;
        color: #ffffff;

        &:hover {
          background-color: #f24b41 !important;
        }
      }

      &:hover {
        background-color: var(--primary);
      }
    }
  }

  .plans {
    display: grid;
    grid-template-columns: repeat(2, 1fr);

    .plan {
      border-left: 2px solid var(--border);
      border-top: 2px solid var(--border);
      border-bottom: 2px solid var(--border);
      position: relative;

      &.red {
        border-color: #f24b41 !important;
      }

      &:first-child {
        border-radius: 24px 0 0 24px;

        &.red {
          border-radius: 0 0 0 24px;
        }
      }

      &:last-child {
        border-radius: 0 24px 24px 0;
        border-right: 2px solid var(--border);

        &.red {
          border-radius: 0 0 24px 0;
        }
      }

      .overlay {
        position: absolute;
        width: calc(100% + 4px);
        height: 52px;
        background-color: #f24b41;
        top: -52px;
        left: -2px;
        border-radius: 24px 24px 0 0;
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: 0.8rem;
        font-weight: 500;
        color: #ffffff;
        gap: 6px;

        img {
          width: auto;
          height: 22px;
        }
      }

      .plan-content {
        padding: 32px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        width: 100%;
        height: 100%;

        .name {
          font-size: 1rem;
          font-weight: 400;
          color: var(--ltext);
        }

        .price-section {
          display: flex;
          align-items: end;
          gap: 6px;

          .price {
            font-size: 2.5rem;
            font-weight: 600;
            color: var(--text);

            &.crossed-out {
              text-decoration: line-through;
              color: var(--ltext);
            }
          }

          .term {
            font-size: 0.8rem;
            font-weight: 400;
            color: var(--ltext);
            margin-bottom: 8px;
          }
        }

        .billed {
          font-size: 0.7rem;
          font-weight: 400;
          color: var(--ltext);
          margin-top: -6px;
          margin-left: 2px;
        }

        .features {
          display: flex;
          flex-direction: column;
          gap: 16px;

          .feature {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 0.8rem;

            svg {
              width: 16px;
              height: 16px;
            }
          }
        }
      }
    }
  }
}

.upgrade-button {
  padding: 8px 16px;
  border-radius: 8px;
  background-color: var(--background);
  border: 2px solid var(--opposite);
  color: var(--text);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  margin: 8px 8px;

  &:hover {
    background-color: var(--secondary);
  }

  &.red {
    border-color: #f24b41;
    color: #ffffff;
    background-color: #f24b41;

    &:hover {
      background-color: #b2372f;
      border-color: #b2372f;
    }
  }
}
</style>
