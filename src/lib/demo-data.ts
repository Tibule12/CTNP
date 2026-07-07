import type { QueueEntry, ServiceQueue } from "./types";

const now = new Date();

export const demoQueue: ServiceQueue = {
  id: "student-financial-aid",
  queueName: "Student Financial Aid Queue",
  organizationName: "Cape Town North College",
  department: "Student Financial Aid",
  capacityPerSession: 50,
  openingTime: "09:00",
  closingTime: "11:00",
  description:
    "Remote queue for bursary, NSFAS, fee clearance, and financial aid support.",
  status: "open",
  createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24).toISOString(),
  currentServingNumber: 1,
  lastAllocatedAt: new Date(now.getTime() - 1000 * 60 * 35).toISOString(),
};

export const demoEntries: QueueEntry[] = Array.from({ length: 86 }, (_, index) => {
  const queueNumber = index + 1;
  const createdAt = new Date(
    now.getTime() - 1000 * 60 * (180 - index),
  ).toISOString();
  const status =
    queueNumber <= 8 ? "served" : queueNumber <= 50 ? "selected" : "waiting";

  return {
    id: `entry-${queueNumber}`,
    queueId: demoQueue.id,
    queueNumber,
    fullName: `Student ${queueNumber}`,
    phoneNumber: `+27 72 000 ${String(queueNumber).padStart(4, "0")}`,
    status,
    createdAt,
    selectedAt:
      queueNumber <= 50
        ? new Date(now.getTime() - 1000 * 60 * 35).toISOString()
        : undefined,
    servedAt:
      queueNumber <= 8
        ? new Date(now.getTime() - 1000 * 60 * (30 - queueNumber)).toISOString()
        : undefined,
  } satisfies QueueEntry;
});
