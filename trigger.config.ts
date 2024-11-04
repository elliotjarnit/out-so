import { defineConfig } from "@trigger.dev/sdk/v3";

export default defineConfig({
  project: "proj_qherffxhnhnwcbonkqgx",
  logLevel: "log",
  retries: {
    enabledInDev: false,
    default: {
      maxAttempts: 2,
      minTimeoutInMs: 1000,
      maxTimeoutInMs: 10000,
      factor: 2,
      randomize: true,
    },
  },
  dirs: ["trigger"],
});
