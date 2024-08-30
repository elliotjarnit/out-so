import type { TriggerConfig } from "@trigger.dev/sdk/v3";

export const config: TriggerConfig = {
  project: "proj_qherffxhnhnwcbonkqgx",
  logLevel: "log",
  additionalPackages: ['nuxt@latest', '@distube/ytdl-core@latest', '@aws-sdk/client-s3@latest', '@aws-sdk/lib-storage@latest', 'googleapis@latest'],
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
  triggerDirectories: ["trigger"],
};
