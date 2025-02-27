<script setup lang="ts">
definePageMeta({
  colorMode: "light",
});
</script>

<template>
  <div class="main">
    <div class="support">
      <div class="section faq">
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
              We offer a specialized plan for creator teams! Get in contact at
              <a href="mailto:teams@out.so">teams@out.so.</a>
            </span>
          </div>
          <div class="question">
            <span class="question-text">What forms of payment can I use?</span>
            <span class="answer">
              We use Stripe to process all transactions for our plans. This
              includes all major credit cards.
            </span>
          </div>
          <div class="question">
            <span class="question-text"
              >Can I get a refund for buying your creator plan?</span
            >
            <span class="answer">
              You can take a look at our
              <NuxtLink to="/legal/refund">Refund Policy</NuxtLink>.
            </span>
          </div>
          <div class="question">
            <span class="question-text"> I found a bug on Out. </span>
            <span class="answer">
              If you find a bug while using Out, please send a detailed
              description of it to <a href="mailto:bugs@out.so">bugs@out.so</a>.
              We appreciate your help!
            </span>
          </div>
        </div>
      </div>
      <div class="section contact">
        <img src="~/assets/logo/small-dark.png" alt="Logo" class="light-logo" />
        <img src="~/assets/logo/small-light.png" alt="Logo" class="dark-logo" />
        <span class="title">Contact our team</span>
        <div class="contact-us">
          Have questions that aren’t listed above or need support with Out? Send
          us an email at <a href="mailto:support@out.so">support@out.so</a> and
          our team will reach out.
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

  .support {
    padding: 64px 32px 0 32px;
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    width: 750px;
    gap: 48px;
  }
}

.section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: 100%;

  img {
    width: 25px;
    height: auto;
  }

  .title {
    font-size: 2.3rem !important;
    font-weight: 700 !important;
  }

  .questions {
    display: grid;
    grid-template-columns: 1fr 1fr;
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

        a {
          color: var(--text);
          font-weight: 500;
          text-decoration: none;
        }
      }
    }
  }
}

.contact-us {
  font-size: 1rem;
  font-weight: 300;
  color: var(--text);
  text-align: center;
  width: 500px;

  a {
    color: var(--text);
    font-weight: 600;
    text-decoration: none;
  }
}
</style>
