import { metadata, task } from "@trigger.dev/sdk/v3";
import { youtubeUploadTask } from "~/trigger/youtube/upload";
import { DateTime } from "luxon";
import { PrismaClient } from "@prisma/client";
import { refreshToken } from "~/trigger/utils";

const prisma = new PrismaClient();

export const uploadTask = task({
  id: "upload",
  queue: {
    concurrencyLimit: 1,
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    user: number;
    schedule: {
      [date: string]: [
        {
          videoId: string;
          to: number[];
          tags?: string[];
        },
      ];
    };
  }) => {
    metadata.set("progress", 0);

    for (const date in payload.schedule) {
      for (const { videoId, to, tags } of payload.schedule[date]) {
        const providers = await prisma.provider.findMany({
          where: {
            id: {
              in: to,
            },
          },
        });

        if (!providers.length || providers.length !== to.length) {
          throw createError({
            statusCode: 404,
            statusMessage: "Providers not found",
          });
        }

        for (const provider of providers) {
          if (provider.userId !== payload.user) {
            throw createError({
              statusCode: 403,
              statusMessage: "Forbidden",
            });
          }

          const video = await prisma.video.findUnique({
            where: {
              id: parseInt(videoId),
            },
          })

          switch (provider.type) {
            case "YOUTUBE":
              await youtubeUploadTask.triggerAndWait(
                {
                  providerId: provider.id.toString(),
                  videoId: videoId,
                  user: payload.user,
                  videoInfo: {
                    title: video?.title || 'New Video',
                    description: video?.description || 'Uploaded with Out',
                    thumbnailURL: video?.thumbnail || '',
                    tags: tags,
                  }
                },
                {
                  tags: [`user:${payload.user}`, `provider:${provider.id}`],
                  concurrencyKey: payload.user.toString(),
                  delay: DateTime.fromISO(date).toJSDate(),
                },
              );
              break;
          }
        }
      }
    }

    metadata.set("progress", 1);
  },
});
