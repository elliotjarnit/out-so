import { batch, metadata, task } from "@trigger.dev/sdk/v3";
import { youtubeUploadTask } from "~/trigger/youtube/upload";
import { DateTime } from "luxon";
import { prisma } from "~/trigger/utils";
import type { Prisma } from "@prisma/client";
import { tiktokUploadTask } from "~/trigger/tiktok/upload";
import { instagramUploadTask } from "~/trigger/instagram/upload";

export const uploadTask = task({
  id: "upload",
  queue: {
    concurrencyLimit: 10
  },
  retry: {
    maxAttempts: 0,
  },
  run: async (payload: {
    user: string;
    schedule: Schedule;
    monthlyUploadsLeft: number;
  }, { ctx }) => {
    metadata.set("progress", 0);

    const tasks = [];
    const fromProviders: any[] = [];
    const toProviders: any[] = [];

    for (const date in payload.schedule) {
      for (const { videoId, to, tags, platformSpecific } of payload.schedule[date]) {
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

          if (!toProviders.some((toProvider: any) => toProvider.id === provider.id)) {
            toProviders.push(provider);
          }

          const video = await prisma.video.findUnique({
            where: {
              id: videoId,
            },
            include: {
              remoteLocations: {
                include: {
                  provider: true
                }
              }
            }
          });

          if (!video) {
            throw createError({
              statusCode: 404,
              statusMessage: "Video not found",
            });
          }

          const originalLocation = video.remoteLocations.find((r) => r.isOriginalLocation);
          const originalProvider = originalLocation?.provider;

          if (originalProvider && !fromProviders.some((fromProvider: any) => fromProvider.id === originalProvider.id)) {
            fromProviders.push(originalProvider);
          }

          // Check if video.remoteLocations already contains the provider.id
          if (video?.remoteLocations.some((remoteLocation) => remoteLocation.providerId === provider.id)) {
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
                    tags: tags || [],
                    privacy: platformSpecific?.youtube?.privacy.toUpperCase() || "PUBLIC",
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
                    title: video?.title ? video.title : video?.description || "Uploaded with Out",
                    tags: tags || [],
                    privacy: platformSpecific?.tiktok?.privacy.toUpperCase() || "PUBLIC",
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
            case "INSTAGRAM":
              tasks.push({
                task: instagramUploadTask,
                payload: {
                  providerId: provider.id.toString(),
                  videoId: videoId,
                  user: payload.user,
                  videoInfo: {
                    title: video?.title || "New Video",
                    description: video?.description || "",
                    tags: tags || [],
                    privacy: platformSpecific?.instagram?.privacy.toUpperCase() || "PUBLIC",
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

    if (tasks.length > payload.monthlyUploadsLeft) {
      throw new Error("Number of uploads exceeds monthly upload limit.");
    }

    const { runs } = await batch.triggerByTaskAndWait(tasks);

    const failed: string[] = [];
    for (const result of runs) {
      if (!result.ok) {
        failed.push(result.id);
      }
    }

    if (failed.length > 0) {
      const user = await prisma.user.findUnique({
        where: {
          id: payload.user,
        },
        select: {
          settings: true,
        },
      });
      const settings = JSON.parse(user?.settings || "{}");
      if (settings.notifications.site.tasks && settings.notifications.site.failedTasks) {
        await prisma.notification.create({
          data: {
            user: {
              connect: {
                id: payload.user,
              },
            },
            type: "TASK_FAILED",
            data: {
              type: "UPLOAD",
              navigateTo: `dashboard/tasks/${ctx.run.id.replace("run_", "")}`,
              from: fromProviders.map((fromProvider: any) => {
                return {
                  id: fromProvider.id,
                  type: fromProvider.type,
                  data: fromProvider.data,
                };
              }),
              to: toProviders.map((toProvider: any) => {
                return {
                  id: toProvider.id,
                  type: toProvider.type,
                  data: toProvider.data,
                };
              }),
            }
          },
        });
      }
      throw new Error("Failed to upload videos: " + failed.join(", "));
    }

    const user = await prisma.user.findUnique({
      where: {
        id: payload.user,
      },
      select: {
        settings: true,
      },
    });
    const settings = JSON.parse(user?.settings || "{}");
    if (settings.notifications.site.tasks && settings.notifications.site.completedUploads) {
      await prisma.notification.create({
        data: {
          user: {
            connect: {
              id: payload.user,
            },
          },
          type: "TASK_COMPLETE",
          data: {
            type: "UPLOAD",
            navigateTo: `dashboard/tasks/${ctx.run.id.replace("run_", "")}`,
            from: fromProviders.map((fromProvider: any) => {
              return {
                id: fromProvider.id,
                type: fromProvider.type,
                data: fromProvider.data,
              };
            }),
            to: toProviders.map((toProvider: any) => {
              return {
                id: toProvider.id,
                type: toProvider.type,
                data: toProvider.data,
              };
            }),
          }
        },
      });
    }
    metadata.set("progress", 1);
  },
});
