import { runs } from "@trigger.dev/sdk/v3";

export default defineEventHandler(async (event) => {
  const user = await getUser(event);

  const runsData = await runs.list({
    limit: 20,
    tag: [`user:${user?.id}`],
  });

  const tasks: Task[] = [];

  for (const run of runsData.data) {
    console.log(run)
    let type = "IMPORT";

    if (run.taskIdentifier === "upload") {
      type = "UPLOAD";
    }

    tasks.push({
      id: run.id,
      type: type,
      status: adjustStatus(run.status),
      taskIdentifier: run.taskIdentifier,
      createdAt: new Date(run.createdAt),
      updatedAt: new Date(run.updatedAt),
      finishedAt: new Date(run.finishedAt),
      delayedUntil: new Date(run.delayedUntil),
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
      return "QUEUED";
    case "EXECUTING":
    case "REATTEMPTING":
    case "DELAYED":
      return "RUNNING";
    case "FROZEN":
      return "PAUSED";
    case "COMPLETED":
      return "FINISHED";
    case "CANCELED":
      return "KILLED";
    case "FAILED":
    case "CRASHED":
    case "INTERRUPTED":
    case "SYSTEM_FAILURE":
    case "EXPIRED":
    default:
      return "ERROR";
  }
}
