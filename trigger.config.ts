import type { TriggerConfig } from "@trigger.dev/sdk/v3";
import { additionalPackages } from "@trigger.dev/build/extensions/core";

export const config: TriggerConfig = {
  project: "proj_qherffxhnhnwcbonkqgx",
  logLevel: "log",
  extensions: [
    additionalPackages({ packages: ['nuxt@latest', '@distube/ytdl-core@latest', '@aws-sdk/client-s3@latest', '@aws-sdk/lib-storage@latest', 'googleapis@latest'] })
  ],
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
};
