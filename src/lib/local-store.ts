"use client";

import { demoEntries, demoQueue } from "./demo-data";
import type {
  QueueAnalytics,
  QueueEntry,
  QueueEntryStatus,
  QueueSnapshot,
  ServiceQueue,
} from "./types";

const STORAGE_KEY = "ctnp-home-affairs-demo-state";

type CtnpState = {
  queues: ServiceQueue[];
  entries: QueueEntry[];
};

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
}

function todayKey(dateString?: string) {
  return new Date(dateString ?? Date.now()).toISOString().slice(0, 10);
}

function seedState(): CtnpState {
  return {
    queues: [demoQueue],
    entries: demoEntries,
  };
}

export function readState(): CtnpState {
  if (typeof window === "undefined") {
    return seedState();
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = seedState();
    writeState(seeded);
    return seeded;
  }

  try {
    return JSON.parse(raw) as CtnpState;
  } catch {
    const seeded = seedState();
    writeState(seeded);
    return seeded;
  }
}

export function writeState(state: CtnpState) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event("ctnp-state-change"));
  }
}

function sortEntries(entries: QueueEntry[]) {
  return [...entries].sort((a, b) => a.queueNumber - b.queueNumber);
}

export function calculateAnalytics(
  queue: ServiceQueue,
  entries: QueueEntry[],
): QueueAnalytics {
  const queueEntries = entries.filter((entry) => entry.queueId === queue.id);
  const today = todayKey();
  const servedToday = queueEntries.filter(
    (entry) => entry.status === "served" && todayKey(entry.servedAt) === today,
  );
  const selectedToday = queueEntries.filter(
    (entry) => entry.selectedAt && todayKey(entry.selectedAt) === today,
  );
  const servedWaitTimes = servedToday
    .map((entry) => {
      if (!entry.servedAt) return 0;
      return Math.max(
        0,
        new Date(entry.servedAt).getTime() - new Date(entry.createdAt).getTime(),
      );
    })
    .filter(Boolean);

  return {
    totalEntries: queueEntries.length,
    servedToday: servedToday.length,
    waiting: queueEntries.filter((entry) => entry.status === "waiting").length,
    selected: queueEntries.filter((entry) => entry.status === "selected").length,
    averageWaitingMinutes: servedWaitTimes.length
      ? Math.round(
          servedWaitTimes.reduce((total, current) => total + current, 0) /
            servedWaitTimes.length /
            60000,
        )
      : 0,
    capacityUtilization: Math.min(
      100,
      Math.round((selectedToday.length / queue.capacityPerSession) * 100),
    ),
  };
}

export function getQueueSnapshot(queueId: string): QueueSnapshot | undefined {
  const state = readState();
  const queue = state.queues.find((item) => item.id === queueId);

  if (!queue) {
    return undefined;
  }

  const entries = sortEntries(
    state.entries.filter((entry) => entry.queueId === queue.id),
  );

  return {
    queue,
    entries,
    analytics: calculateAnalytics(queue, entries),
  };
}

export function getQueues() {
  return readState().queues;
}

export function createQueue(
  queue: Omit<ServiceQueue, "id" | "status" | "createdAt">,
) {
  const state = readState();
  const id = queue.queueName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 42);
  const finalId = state.queues.some((item) => item.id === id)
    ? `${id}-${state.queues.length + 1}`
    : id;

  const nextQueue: ServiceQueue = {
    ...queue,
    id: finalId || createId("queue"),
    status: "open",
    createdAt: new Date().toISOString(),
  };

  writeState({
    ...state,
    queues: [nextQueue, ...state.queues],
  });

  return nextQueue;
}

export function updateQueueStatus(queueId: string, status: ServiceQueue["status"]) {
  const state = readState();
  writeState({
    ...state,
    queues: state.queues.map((queue) =>
      queue.id === queueId ? { ...queue, status } : queue,
    ),
  });
}

export function joinQueue(queueId: string, fullName: string, phoneNumber: string) {
  const state = readState();
  const queueEntries = state.entries.filter((entry) => entry.queueId === queueId);
  const queueNumber =
    queueEntries.reduce((highest, entry) => Math.max(highest, entry.queueNumber), 0) +
    1;
  const entry: QueueEntry = {
    id: createId("entry"),
    queueId,
    queueNumber,
    fullName,
    phoneNumber,
    status: "waiting",
    createdAt: new Date().toISOString(),
  };

  writeState({
    ...state,
    entries: [...state.entries, entry],
  });

  return entry;
}

export function allocateCapacity(queueId: string, capacity: number) {
  const state = readState();
  const now = new Date().toISOString();
  const waitingEntries = sortEntries(
    state.entries.filter(
      (entry) => entry.queueId === queueId && entry.status === "waiting",
    ),
  ).slice(0, capacity);
  const selectedIds = new Set(waitingEntries.map((entry) => entry.id));

  writeState({
    queues: state.queues.map((queue) =>
      queue.id === queueId ? { ...queue, lastAllocatedAt: now } : queue,
    ),
    entries: state.entries.map((entry) =>
      selectedIds.has(entry.id)
        ? { ...entry, status: "selected", selectedAt: now }
        : entry,
    ),
  });

  return waitingEntries.length;
}

export function updateEntryStatus(
  queueId: string,
  entryId: string,
  status: QueueEntryStatus,
) {
  const state = readState();
  const now = new Date().toISOString();
  const stamp =
    status === "served"
      ? { servedAt: now }
      : status === "skipped"
        ? { skippedAt: now }
        : status === "expired"
          ? { expiredAt: now }
          : {};

  writeState({
    queues: state.queues.map((queue) => {
      if (queue.id !== queueId) return queue;
      const entry = state.entries.find((item) => item.id === entryId);
      return entry ? { ...queue, currentServingNumber: entry.queueNumber } : queue;
    }),
    entries: state.entries.map((entry) =>
      entry.id === entryId ? { ...entry, status, ...stamp } : entry,
    ),
  });
}

export function callNextPerson(queueId: string) {
  const state = readState();
  const nextEntry = sortEntries(
    state.entries.filter(
      (entry) => entry.queueId === queueId && entry.status === "selected",
    ),
  )[0];

  if (!nextEntry) return undefined;

  writeState({
    ...state,
    queues: state.queues.map((queue) =>
      queue.id === queueId
        ? { ...queue, currentServingNumber: nextEntry.queueNumber }
        : queue,
    ),
  });

  return nextEntry;
}

export function getEntryPosition(queueId: string, entryId: string) {
  const entries = sortEntries(
    readState().entries.filter(
      (entry) =>
        entry.queueId === queueId &&
        (entry.status === "waiting" || entry.status === "selected"),
    ),
  );
  const index = entries.findIndex((entry) => entry.id === entryId);

  return {
    position: index >= 0 ? index + 1 : 0,
    ahead: index > 0 ? index : 0,
    queueSize: entries.length,
  };
}
