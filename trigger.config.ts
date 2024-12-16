import { defineConfig } from "@trigger.dev/sdk/v3";
import { prismaExtension } from "@trigger.dev/build/extensions/prisma";
import { PrismaInstrumentation } from "@prisma/instrumentation";
import { HttpInstrumentation } from "@opentelemetry/instrumentation-http";
import { UndiciInstrumentation } from "@opentelemetry/instrumentation-undici";
import type { BuildExtension } from "@trigger.dev/build";
import { ffmpeg } from "@trigger.dev/build/extensions/core";

export default defineConfig({
  project: "proj_qherffxhnhnwcbonkqgx",
  logLevel: "log",
  build: {
    extensions: [
      prismaExtension({
        schema: "prisma/schema.prisma",
      }),
      ffmpeg(),
      ytdlp(),
    ],
  },
  instrumentations: [
    new PrismaInstrumentation(),
    new HttpInstrumentation(),
    new UndiciInstrumentation(),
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
});

export function ytdlp(): BuildExtension {
  return {
    name: "yt-dlp",
    onBuildComplete(context) {
      if (context.target === "dev") return;
      context.logger.debug("Adding yt-dlp");

      context.addLayer({
        id: "yt-dlp",
        image: {
          pkgs: ["yt-dlp"],
        },
        commands: ["yt-dlp --update-to nightly"],
        deploy: {
          env: {
            YOUTUBE_DL_DIR: "/usr/bin",
            YOUTUBE_DL_FILENAME: "yt-dlp",
          },
          override: true,
        },
      });
    },
  };
}
