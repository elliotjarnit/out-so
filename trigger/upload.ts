import { metadata, task } from "@trigger.dev/sdk/v3";
import { youtubeUploadTask } from "~/trigger/youtube/upload";
import { DateTime } from "luxon";

export const uploadTask = task({
  id: "upload",
  queue: {
    concurrencyLimit: 1,
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    schedule: {
      [date: string]: [
        {
          videoId: string;
          to: string[];
        },
      ];
    };
  }) => {
    await metadata.set("progress", 0);

    for (const date in payload.schedule) {
      for (const { videoId, to } of payload.schedule[date]) {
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
          if (provider.userId !== user?.id) {
            throw createError({
              statusCode: 403,
              statusMessage: "Forbidden",
            });
          }

          const tokenData = await getAccessAndRefreshToken(
            provider.id.toString(),
          );

          switch (provider.type) {
            case "youtube":
              await youtubeUploadTask.trigger(
                {
                  providerId: provider.id.toString(),
                  providerAuth: {
                    access_token: tokenData?.access_token ?? "",
                    refresh_token: tokenData?.refresh_token ?? "",
                  },
                  videoId: videoId,
                  user: user?.id,
                },
                {
                  tags: [`user:${user?.id}`, `provider:${provider.id}`],
                  concurrencyKey: user?.id.toString(),
                  delay: DateTime.fromISO(date).toJSDate(),
                },
              );
              break;
          }
        }
      }
    }

    await metadata.set("progress", 1);
  },
});
