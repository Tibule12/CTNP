export type QueueState = "open" | "closed";

export type QueueEntryStatus =
  | "waiting"
  | "selected"
  | "expired"
  | "served"
  | "skipped";

export type ServiceQueue = {
  id: string;
  queueName: string;
  organizationName: string;
  department: string;
  capacityPerSession: number;
  openingTime: string;
  closingTime: string;
  description: string;
  status: QueueState;
  createdAt: string;
  currentServingNumber?: number;
  lastAllocatedAt?: string;
};

export type QueueEntry = {
  id: string;
  queueId: string;
  queueNumber: number;
  fullName: string;
  phoneNumber: string;
  status: QueueEntryStatus;
  createdAt: string;
  selectedAt?: string;
  servedAt?: string;
  skippedAt?: string;
  expiredAt?: string;
};

export type QueueAnalytics = {
  totalEntries: number;
  servedToday: number;
  waiting: number;
  selected: number;
  averageWaitingMinutes: number;
  capacityUtilization: number;
};

export type QueueSnapshot = {
  queue: ServiceQueue;
  entries: QueueEntry[];
  analytics: QueueAnalytics;
};
