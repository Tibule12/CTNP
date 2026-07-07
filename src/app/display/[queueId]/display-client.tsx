"use client";

import Link from "next/link";
import { ArrowLeft, Clock, UsersRound } from "lucide-react";
import { EntryStatusBadge, QueueStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { useQueue } from "@/hooks/use-ctnp";
import { formatTimeRange } from "@/lib/utils";

export default function DisplayClient({ queueId }: { queueId: string }) {
  const { snapshot } = useQueue(queueId);

  if (!snapshot) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--foreground)] p-6 text-white">
        <div className="text-center">
          <h1 className="text-4xl font-black">Queue not found</h1>
          <Button asChild className="mt-6" variant="secondary">
            <Link href="/admin">Back to admin</Link>
          </Button>
        </div>
      </main>
    );
  }

  const { queue, entries } = snapshot;
  const selected = entries.filter((entry) => entry.status === "selected");
  const waiting = entries.filter((entry) => entry.status === "waiting");
  const selectedNumbers = selected.map((entry) => entry.queueNumber);
  const selectedRange = selectedNumbers.length
    ? `#${Math.min(...selectedNumbers)} - #${Math.max(...selectedNumbers)}`
    : "No selected range";
  const nextNumbers = selected.slice(0, 8);

  return (
    <main className="min-h-screen bg-[#071527] text-white">
      <header className="border-b border-white/10 bg-white/5">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-5">
          <div>
            <p className="text-sm font-black uppercase text-blue-200">CTNP Display</p>
            <h1 className="mt-1 text-3xl font-black">{queue.queueName}</h1>
          </div>
          <div className="flex items-center gap-3">
            <QueueStatusBadge status={queue.status} />
            <Button asChild variant="secondary">
              <Link href="/admin">
                <ArrowLeft size={17} />
                Admin
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[1fr_420px]">
        <div className="rounded-lg border border-white/10 bg-white/[0.06] p-8">
          <p className="text-lg font-black uppercase text-blue-200">
            Current Queue Number
          </p>
          <p className="mt-6 text-[clamp(6rem,18vw,16rem)] font-black leading-none">
            #{queue.currentServingNumber ?? "-"}
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-md bg-white/10 p-5">
              <p className="text-sm font-bold uppercase text-blue-200">
                Selected range
              </p>
              <p className="mt-2 text-4xl font-black">{selectedRange}</p>
            </div>
            <div className="rounded-md bg-white/10 p-5">
              <p className="text-sm font-bold uppercase text-blue-200">
                Session time
              </p>
              <p className="mt-2 text-4xl font-black">
                {formatTimeRange(queue.openingTime, queue.closingTime)}
              </p>
            </div>
          </div>
        </div>

        <aside className="rounded-lg border border-white/10 bg-white/[0.06] p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black">Next Numbers</h2>
              <p className="text-sm text-blue-100">
                Please prepare to report when called.
              </p>
            </div>
            <UsersRound className="text-blue-200" size={30} />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {nextNumbers.map((entry) => (
              <div
                key={entry.id}
                className="rounded-md border border-white/10 bg-white/10 p-4"
              >
                <p className="text-4xl font-black">#{entry.queueNumber}</p>
                <div className="mt-3">
                  <EntryStatusBadge status={entry.status} />
                </div>
              </div>
            ))}
            {!nextNumbers.length && (
              <div className="col-span-2 rounded-md border border-white/10 bg-white/10 p-6 text-center text-blue-100">
                No selected users yet.
              </div>
            )}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-md bg-white/10 p-4">
              <Clock className="text-blue-200" size={22} />
              <p className="mt-3 text-3xl font-black">{selected.length}</p>
              <p className="text-xs font-bold uppercase text-blue-100">Selected</p>
            </div>
            <div className="rounded-md bg-white/10 p-4">
              <UsersRound className="text-blue-200" size={22} />
              <p className="mt-3 text-3xl font-black">{waiting.length}</p>
              <p className="text-xs font-bold uppercase text-blue-100">Waiting</p>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
