"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  allocateCapacity,
  callNextPerson,
  createQueue,
  getEntryPosition,
  getQueueSnapshot,
  getQueues,
  joinQueue,
  updateEntryStatus,
  updateQueueStatus,
} from "@/lib/local-store";
import type { QueueEntryStatus, ServiceQueue } from "@/lib/types";

export function useCtnp() {
  const [version, setVersion] = useState(0);

  const refresh = useCallback(() => setVersion((current) => current + 1), []);

  useEffect(() => {
    const handleStorage = () => refresh();
    window.addEventListener("storage", handleStorage);
    window.addEventListener("ctnp-state-change", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("ctnp-state-change", handleStorage);
    };
  }, [refresh]);

  const queues = useMemo(() => {
    void version;
    return getQueues();
  }, [version]);

  return {
    queues,
    refresh,
    createQueue: (queue: Omit<ServiceQueue, "id" | "status" | "createdAt">) => {
      const result = createQueue(queue);
      refresh();
      return result;
    },
    updateQueueStatus: (queueId: string, status: ServiceQueue["status"]) => {
      updateQueueStatus(queueId, status);
      refresh();
    },
  };
}

export function useQueue(queueId: string) {
  const [version, setVersion] = useState(0);

  const refresh = useCallback(() => setVersion((current) => current + 1), []);

  useEffect(() => {
    const handleStorage = () => refresh();
    window.addEventListener("storage", handleStorage);
    window.addEventListener("ctnp-state-change", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("ctnp-state-change", handleStorage);
    };
  }, [refresh]);

  const snapshot = useMemo(() => {
    void version;
    return getQueueSnapshot(queueId);
  }, [queueId, version]);

  return {
    snapshot,
    refresh,
    joinQueue: (fullName: string, phoneNumber: string) => {
      const entry = joinQueue(queueId, fullName, phoneNumber);
      refresh();
      return entry;
    },
    allocateCapacity: (capacity: number) => {
      const selected = allocateCapacity(queueId, capacity);
      refresh();
      return selected;
    },
    callNextPerson: () => {
      const next = callNextPerson(queueId);
      refresh();
      return next;
    },
    updateEntryStatus: (entryId: string, status: QueueEntryStatus) => {
      updateEntryStatus(queueId, entryId, status);
      refresh();
    },
    getEntryPosition: (entryId: string) => getEntryPosition(queueId, entryId),
  };
}
