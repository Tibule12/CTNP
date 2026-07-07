import { Badge } from "@/components/ui/badge";
import type { QueueEntryStatus, QueueState } from "@/lib/types";

const entryTone: Record<QueueEntryStatus, "blue" | "gray" | "green" | "amber" | "red"> = {
  waiting: "blue",
  selected: "green",
  expired: "red",
  served: "gray",
  skipped: "amber",
};

export function EntryStatusBadge({ status }: { status: QueueEntryStatus }) {
  return <Badge tone={entryTone[status]}>{status}</Badge>;
}

export function QueueStatusBadge({ status }: { status: QueueState }) {
  return <Badge tone={status === "open" ? "green" : "gray"}>{status}</Badge>;
}
