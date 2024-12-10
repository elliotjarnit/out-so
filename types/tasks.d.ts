declare const enum TaskStatus {
  QUEUED = "QUEUED",
  RUNNING = "RUNNING",
  PAUSED = "PAUSED",
  COMPLETED = "COMPLETED",
  KILLED = "KILLED",
  ERROR = "ERROR",
}

declare const enum TaskType {
  IMPORT = "IMPORT",
  UPLOAD = "UPLOAD",
}

declare interface Task {
  id: string;
  type: TaskType;
  status: TaskStatus;
  taskIdentifier: string;
  createdAt: Date;
  updatedAt: Date;
  finishedAt?: Date;
  delayedUntil?: Date;
  tags: string[];
  fromAccounts: Provider[];
  toAccounts?: Provider[];
  videos?: any[];
}
