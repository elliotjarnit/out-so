import { runs } from "@trigger.dev/sdk/v3";
import type { Prisma} from "@prisma/client";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const user = await getUser(event);

  const run = await runs.retrieve('run_' + id);

  if (!run) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Run not found',
    });
  }

  if (!run.tags.includes(`user:${user?.id}`)) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Forbidden',
    });
  }

  let type: string = "IMPORT";

  if (run.taskIdentifier === "upload") {
    type = "UPLOAD";
  }

  const providerTags = run.tags.filter((tag) => tag.startsWith(type === 'IMPORT' ? "provider:" : "from-provider:"));
  const providerIds = providerTags.map((tag) => parseInt(tag.split(":")[1]));

  const fromProviders: Provider[] = [];

  const providerQuery = await prisma.provider.findMany({
    where: {
      id: {
        in: providerIds,
      },
    },
  });

  for (const provider of providerQuery) {
    fromProviders.push({
      id: provider.id,
      type: provider.type as ProviderType,
      platformId: provider.platformId,
      data: provider.data as Prisma.JsonObject,
      createdAt: new Date(provider.createdAt),
      updatedAt: new Date(provider.updatedAt),
    });
  }

  const toProviders: Provider[] = [];
  const videos: any[] = [];

  if (type === "UPLOAD") {
    const toProviderTags = run.tags.filter((tag) => tag.startsWith("to-provider:"));
    const toProviderIds = toProviderTags.map((tag) => parseInt(tag.split(":")[1]));

    const toProviderQuery = await prisma.provider.findMany({
      where: {
        id: {
          in: toProviderIds,
        },
      },
    });

    for (const provider of toProviderQuery) {
      toProviders.push({
        id: provider.id,
        type: provider.type as ProviderType,
        platformId: provider.platformId,
        data: provider.data as Prisma.JsonObject,
        createdAt: new Date(provider.createdAt),
        updatedAt: new Date(provider.updatedAt),
      });
    }

    const videoIds = [];
    const schedule = run.payload.schedule;
    const videoDates: any = {};

    for (const date in schedule) {
      for (const { videoId } of schedule[date]) {
        videoIds.push(videoId);
        videoDates[videoId] = date;
      }
    }

    const videoQuery = await prisma.video.findMany({
      where: {
        id: {
          in: videoIds,
        },
      },
    });

    for (const video of videoQuery) {
      videos.push({
        ...video,
        scheduledFor: new Date(videoDates[video.id]),
      });
    }
  }

  return {
    id: run.id.replace("run_", ""),
    type: type as TaskType,
    status: adjustStatus(run.status),
    taskIdentifier: run.taskIdentifier,
    createdAt: new Date(run.createdAt),
    updatedAt: new Date(run.updatedAt),
    finishedAt: run.finishedAt ? new Date(run.finishedAt) : undefined,
    delayedUntil: run.delayedUntil ? new Date(run.delayedUntil) : undefined,
    tags: run.tags,
    fromAccounts: fromProviders,
    toAccounts: toProviders ? toProviders : undefined,
    videos: videos ? videos : undefined,
  };
});

function adjustStatus(status: string): TaskStatus {
  switch (status) {
    case "QUEUED":
    case "WAITING_FOR_DEPLOY":
      return "QUEUED" as TaskStatus;
    case "EXECUTING":
    case "REATTEMPTING":
    case "DELAYED":
      return "RUNNING" as TaskStatus;
    case "FROZEN":
      return "PAUSED" as TaskStatus;
    case "COMPLETED":
      return "FINISHED" as TaskStatus;
    case "CANCELED":
      return "KILLED" as TaskStatus;
    case "FAILED":
    case "CRASHED":
    case "INTERRUPTED":
    case "SYSTEM_FAILURE":
    case "EXPIRED":
    default:
      return "ERROR" as TaskStatus;
  }
}
