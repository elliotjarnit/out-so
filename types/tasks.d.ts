declare const enum TaskStatus {
  QUEUED = "QUEUED",
  RUNNING = "RUNNING",
  PAUSED = "PAUSED",
  FINISHED = "FINISHED",
  KILLED = "KILLED",
  ERROR = "ERROR",
}

declare interface Task {
  id: string;
  status: TaskStatus;
  taskIdentifier: string;
  createdAt: Date;
  updatedAt: Date;
  finishedAt: Date;
  delayedUntil: Date;
  tags: string[];
}
