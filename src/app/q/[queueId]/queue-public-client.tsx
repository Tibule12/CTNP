"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock3, Phone, UserRound } from "lucide-react";
import { PageShell } from "@/components/app-shell";
import { EntryStatusBadge, QueueStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Panel } from "@/components/ui/panel";
import { useQueue } from "@/hooks/use-ctnp";
import { formatTimeRange } from "@/lib/utils";

const entryStorageKey = (queueId: string) => `ctnp-last-entry-${queueId}`;

export default function QueuePublicClient({ queueId }: { queueId: string }) {
  const { snapshot, joinQueue, getEntryPosition } = useQueue(queueId);
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [joinedEntryId, setJoinedEntryId] = useState<string | null>(null);

  useEffect(() => {
    setJoinedEntryId(window.localStorage.getItem(entryStorageKey(queueId)));
  }, [queueId]);

  const joinedEntry = useMemo(() => {
    if (!snapshot || !joinedEntryId) return undefined;
    return snapshot.entries.find((entry) => entry.id === joinedEntryId);
  }, [joinedEntryId, snapshot]);

  if (!snapshot) {
    return (
      <PageShell>
        <div className="mx-auto max-w-3xl px-4 py-12">
          <Panel>
            <h1 className="text-2xl font-black">Queue not found</h1>
            <p className="mt-2 text-[var(--muted)]">
              The public queue link is unavailable or has been removed.
            </p>
            <Button asChild className="mt-5">
              <Link href="/">Back to queues</Link>
            </Button>
          </Panel>
        </div>
      </PageShell>
    );
  }

  const { queue, entries } = snapshot;
  const activeEntries = entries.filter(
    (entry) => entry.status === "waiting" || entry.status === "selected",
  );
  const nextWaitingNumber =
    entries.reduce((highest, entry) => Math.max(highest, entry.queueNumber), 0) + 1;
  const position = joinedEntry
    ? getEntryPosition(joinedEntry.id)
    : { position: nextWaitingNumber, ahead: Math.max(0, nextWaitingNumber - 1), queueSize: activeEntries.length };
  const joinedStatusMessage =
    joinedEntry?.status === "selected"
      ? `You have been selected. Please report during ${formatTimeRange(queue.openingTime, queue.closingTime)}.`
      : joinedEntry?.status === "served"
        ? "You have already been marked as served."
        : joinedEntry?.status === "skipped"
          ? "You were skipped. Please speak to the service desk if you are still waiting."
          : joinedEntry
            ? "You are still waiting. Keep this page open or return to this same link to check your status."
            : "Join the queue to get your number and live status.";

  function handleJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fullName.trim() || !phoneNumber.trim() || queue.status !== "open") return;

    const entry = joinQueue(fullName.trim(), phoneNumber.trim());
    window.localStorage.setItem(entryStorageKey(queueId), entry.id);
    setJoinedEntryId(entry.id);
    setFullName("");
    setPhoneNumber("");
  }

  return (
    <PageShell>
      <section className="border-b border-[var(--border)] bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex min-h-9 items-center gap-2 rounded-md text-sm font-semibold text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            <ArrowLeft size={17} />
            Back to queues
          </Link>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-black text-[var(--foreground)]">
                  {queue.queueName}
                </h1>
                <QueueStatusBadge status={queue.status} />
              </div>
              <p className="mt-2 max-w-2xl text-[var(--muted)]">
                {queue.organizationName} / {queue.department}
              </p>
            </div>
            <div className="rounded-md bg-[var(--surface-strong)] px-4 py-3">
              <p className="text-xs font-bold uppercase text-[var(--muted)]">
                Service session
              </p>
              <p className="text-lg font-black text-[var(--foreground)]">
                {formatTimeRange(queue.openingTime, queue.closingTime)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[420px_1fr] lg:px-8">
        <Panel>
          <h2 className="text-xl font-black text-[var(--foreground)]">
            Join Queue
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Enter your details once. CTNP generates your queue number and keeps
            your place without an account.
          </p>
          <form className="mt-5 space-y-4" onSubmit={handleJoin}>
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <div className="relative">
                <UserRound
                  className="pointer-events-none absolute left-3 top-3 text-[var(--muted)]"
                  size={18}
                />
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className="pl-10"
                  placeholder="e.g. Naledi Mokoena"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <div className="relative">
                <Phone
                  className="pointer-events-none absolute left-3 top-3 text-[var(--muted)]"
                  size={18}
                />
                <Input
                  id="phoneNumber"
                  value={phoneNumber}
                  onChange={(event) => setPhoneNumber(event.target.value)}
                  className="pl-10"
                  placeholder="+27 72 000 0000"
                  required
                />
              </div>
            </div>
            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={queue.status !== "open"}
            >
              Join and get queue number
            </Button>
          </form>
        </Panel>

        <div className="space-y-5">
          <Panel className="bg-[var(--primary)] text-white">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase text-blue-100">
                  {joinedEntry ? "Your Queue Number" : "Estimated Queue Number"}
                </p>
                <p className="mt-2 text-6xl font-black leading-none">
                  #{joinedEntry?.queueNumber ?? nextWaitingNumber}
                </p>
              </div>
              {joinedEntry ? (
                <div className="rounded-md bg-white/12 p-4">
                  <EntryStatusBadge status={joinedEntry.status} />
                  <p className="mt-3 text-sm font-semibold text-blue-50">
                    {joinedStatusMessage}
                  </p>
                </div>
              ) : (
                <Clock3 className="text-blue-100" size={56} />
              )}
            </div>
          </Panel>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ["Current queue size", activeEntries.length],
              ["Current position", position.position || "-"],
              ["People ahead", position.ahead],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-lg border border-[var(--border)] bg-white p-5"
              >
                <p className="text-xs font-bold uppercase text-[var(--muted)]">
                  {label}
                </p>
                <p className="mt-2 text-3xl font-black text-[var(--foreground)]">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <Panel>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-1 text-[var(--success)]" size={22} />
              <div>
                <h2 className="font-black text-[var(--foreground)]">
                  Waiting Dashboard
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  This is the page citizens see after joining. Their status
                  changes from Waiting to Selected when the office allocates
                  today&apos;s capacity.
                </p>
                {joinedEntry && (
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="font-bold text-[var(--muted)]">Name</dt>
                      <dd className="font-black text-[var(--foreground)]">
                        {joinedEntry.fullName}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-[var(--muted)]">Phone</dt>
                      <dd className="font-black text-[var(--foreground)]">
                        {joinedEntry.phoneNumber}
                      </dd>
                    </div>
                  </dl>
                )}
              </div>
            </div>
          </Panel>
        </div>
      </section>
    </PageShell>
  );
}
