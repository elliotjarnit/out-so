import { runs } from "@trigger.dev/sdk/v3";

export default defineEventHandler(async (event) => {
  const user = await getUser(event);

  const runsData = await runs.list({
    limit: 20,
    tag: [`user:${user?.id}`],
  });

  const tasks: Task[] = [];

  for (const run of runsData.data) {
    let type: string = "IMPORT";

    if (run.taskIdentifier === "upload") {
      type = "UPLOAD";
    }

    tasks.push({
      id: run.id,
      type: type as TaskType,
      status: adjustStatus(run.status),
      taskIdentifier: run.taskIdentifier,
      createdAt: new Date(run.createdAt),
      updatedAt: new Date(run.updatedAt),
      finishedAt: run.finishedAt ? new Date(run.finishedAt) : undefined,
      delayedUntil: run.delayedUntil ? new Date(run.delayedUntil) : undefined,
      tags: run.tags,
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
