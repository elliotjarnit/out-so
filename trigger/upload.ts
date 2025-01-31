import { batch, metadata, task } from "@trigger.dev/sdk/v3";
import { youtubeUploadTask } from "~/trigger/youtube/upload";
import { DateTime } from "luxon";
import { prisma } from "~/trigger/utils";
import type { Prisma } from "@prisma/client";
import { tiktokUploadTask } from "~/trigger/tiktok/upload";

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
    schedule: Schedule;
  }) => {
    metadata.set("progress", 0);

    const tasks = [];

    for (const date in payload.schedule) {
      for (const { videoId, to, tags, privacy, platformSpecific } of payload.schedule[date]) {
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
          });

          // Check if video.uploadedTo already contains the provider.id
          if (
            (video?.uploadedTo as Prisma.JsonArray).some(
              (uploadedTo: any) => uploadedTo?.id === provider.id,
            )
          ) {
            continue;
          }

          switch (provider.type) {
            case "YOUTUBE":
              tasks.push({
                task: youtubeUploadTask,
                payload: {
                  providerId: provider.id.toString(),
                  videoId: videoId,
                  user: payload.user,
                  videoInfo: {
                    title: video?.title || "New Video",
                    description: video?.description || "Uploaded with Out",
                    thumbnailURL: video?.thumbnail || "",
                    tags: tags,
                  },
                },
                options: {
                  delay: DateTime.fromISO(date).toJSDate(),
                },
              });
              break;
            case "TIKTOK":
              tasks.push({
                task: tiktokUploadTask,
                payload: {
                  providerId: provider.id.toString(),
                  videoId: videoId,
                  user: payload.user,
                  videoInfo: {
                    title: video?.title || "New Video",
                    description: video?.description || "Uploaded with Out",
                    thumbnailURL: video?.thumbnail || "",
                    tags: tags,
                    privacy: privacy,
                    branding: platformSpecific?.tiktok?.branding || "NONE",
                    canComment: platformSpecific?.tiktok?.canComment || true,
                    canDuet: platformSpecific?.tiktok?.canDuet || true,
                    canStitch: platformSpecific?.tiktok?.canStitch || true,
                  },
                },
                options: {
                  delay: DateTime.fromISO(date).toJSDate(),
                },
              });
              break;
          }
        }
      }
    }

    const { runs } = await batch.triggerByTaskAndWait(tasks);

    const failed: string[] = [];
    for (const result of runs) {
      if (!result.ok) {
        failed.push(result.id);
      }
    }

    if (failed.length > 0) {
      throw new Error("Failed to upload videos: " + failed.join(", "));
    }

    metadata.set("progress", 1);
  },
});
