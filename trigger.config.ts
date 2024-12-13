import { defineConfig } from "@trigger.dev/sdk/v3";
import { prismaExtension } from "@trigger.dev/build/extensions/prisma";
import { PrismaInstrumentation } from "@prisma/instrumentation";
import { HttpInstrumentation } from "@opentelemetry/instrumentation-http";
import { UndiciInstrumentation } from "@opentelemetry/instrumentation-undici";

export default defineConfig({
  project: "proj_qherffxhnhnwcbonkqgx",
  logLevel: "log",
  build: {
    extensions: [
      prismaExtension({
        schema: "prisma/schema.prisma"
      }),
    ],
  },
  // instrumentations: [new PrismaInstrumentation(), new HttpInstrumentation(), new UndiciInstrumentation()],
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
