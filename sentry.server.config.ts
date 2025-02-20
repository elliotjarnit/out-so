import * as Sentry from "@sentry/nuxt";

Sentry.init({
  dsn: "https://d81d66b899532c460ba5d3235200e373@o4507864420712448.ingest.us.sentry.io/4507864428511232",

  // We recommend adjusting this value in production, or using tracesSampler
  // for finer control
  tracesSampleRate: 1.0,

  environment: process.env.COOLIFY_BRANCH || "development",

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,
});
