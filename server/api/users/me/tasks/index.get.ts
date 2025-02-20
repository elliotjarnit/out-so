import { runs } from "@trigger.dev/sdk/v3";
import type { Prisma } from "@prisma/client";

const runtimeConfig = useRuntimeConfig();

export default defineEventHandler(async (event) => {
  const user = await getUser(event);

  let runsData = await runs.list({
    limit: 100,
    tag: [`user:${user?.id}`],
    from: new Date("2025-01-01T00:00:00Z"),
  });

  runsData.data = runsData.data.filter((run) =>
    run.tags.some((tag) => tag === `env:${runtimeConfig.private.env}`),
  );

  const tasks: Task[] = [];

  const userProviders = await prisma.provider.findMany({
    where: {
      userId: user?.id,
    },
  });

  for (const run of runsData.data) {
    let type: string = "IMPORT";

    if (run.taskIdentifier === "upload") {
      type = "UPLOAD";
    }

    const providerTags = run.tags.filter((tag) =>
      tag.startsWith(type === "IMPORT" ? "provider:" : "from-provider:"),
    );
    const providerIds = providerTags.map((tag) => parseInt(tag.split(":")[1]));

    const fromProviders: Provider[] = [];

    for (const id of providerIds) {
      const provider = userProviders.find((provider) => provider.id === id);
      if (!provider) continue;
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

    if (type === "UPLOAD") {
      const toProviderTags = run.tags.filter((tag) =>
        tag.startsWith("to-provider:"),
      );
      const toProviderIds = toProviderTags.map((tag) =>
        parseInt(tag.split(":")[1]),
      );

      for (const id of toProviderIds) {
        const provider = userProviders.find((provider) => provider.id === id);
        if (!provider) continue;
        toProviders.push({
          id: provider.id,
          type: provider.type as ProviderType,
          platformId: provider.platformId,
          data: provider.data as Prisma.JsonObject,
          createdAt: new Date(provider.createdAt),
          updatedAt: new Date(provider.updatedAt),
        });
      }
    }

    tasks.push({
      id: run.id.replace("run_", ""),
      type: type as TaskType,
      status: adjustStatus(run.status),
      taskIdentifier: run.taskIdentifier,
      createdAt: new Date(run.createdAt),
      updatedAt: new Date(run.updatedAt),
      finishedAt:
        type === "IMPORT"
          ? undefined
          : run.finishedAt
            ? new Date(run.finishedAt)
            : undefined,
      delayedUntil: run.delayedUntil ? new Date(run.delayedUntil) : undefined,
      tags: run.tags,
      fromAccounts: fromProviders,
      toAccounts: toProviders ? toProviders : undefined,
    });
  }

  return {
    tasks,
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
    case "FROZEN":
      return "RUNNING" as TaskStatus;
    case "COMPLETED":
      return "COMPLETED" as TaskStatus;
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
