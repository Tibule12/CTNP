"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clock,
  HomeIcon,
  QrCode,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { PageShell } from "@/components/app-shell";
import { QueueStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { useCtnp } from "@/hooks/use-ctnp";
import { formatTimeRange, pluralize } from "@/lib/utils";

export default function Home() {
  const { queues } = useCtnp();
  const openQueues = queues.filter((queue) => queue.status === "open");
  const summaryCards: { label: string; value: string | number; Icon: LucideIcon }[] = [
    { label: "Open queues", value: openQueues.length, Icon: Users },
    { label: "Remote entries", value: "86+", Icon: HomeIcon },
    { label: "QR enabled", value: "Yes", Icon: QrCode },
    { label: "Session allocation", value: "Auto", Icon: Clock },
  ];

  return (
    <PageShell>
      <section className="border-b border-[var(--border)] bg-white">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8">
          <div className="flex flex-col justify-center">
            <p className="text-sm font-black uppercase text-[var(--primary)]">
              CTNP - Call The Next Person
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-black leading-tight text-[var(--foreground)] sm:text-5xl">
              Stay at home until it&apos;s your turn.
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[var(--muted)]">
              A smart queue allocation platform for universities, colleges, and
              public service desks. Join remotely, wait off-site, and travel only
              when selected.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href={openQueues[0] ? `/q/${openQueues[0].id}` : "/admin"}>
                  Join an open queue
                  <ArrowRight size={18} />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/admin">
                  Admin dashboard
                  <ShieldCheck size={18} />
                </Link>
              </Button>
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-strong)] p-5">
            <div className="grid grid-cols-2 gap-3">
              {summaryCards.map(({ label, value, Icon }) => (
                <div
                  key={label}
                  className="rounded-md border border-[var(--border)] bg-white p-4"
                >
                  <Icon className="text-[var(--primary)]" size={22} />
                  <p className="mt-4 text-2xl font-black text-[var(--foreground)]">
                    {value}
                  </p>
                  <p className="text-sm font-semibold text-[var(--muted)]">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-black text-[var(--foreground)]">
              Available Queues
            </h2>
            <p className="text-sm text-[var(--muted)]">
              No user accounts required. Use your name and phone number only.
            </p>
          </div>
          <Button asChild variant="secondary">
            <Link href="/admin">Create queue</Link>
          </Button>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {queues.map((queue) => (
            <Panel key={queue.id}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-black text-[var(--foreground)]">
                      {queue.queueName}
                    </h3>
                    <QueueStatusBadge status={queue.status} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[var(--muted)]">
                    {queue.organizationName} / {queue.department}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                    {queue.description}
                  </p>
                </div>
                <Button asChild disabled={queue.status !== "open"}>
                  <Link href={`/q/${queue.id}`}>
                    Join
                    <ArrowRight size={17} />
                  </Link>
                </Button>
              </div>
              <div className="mt-5 grid gap-3 border-t border-[var(--border)] pt-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-bold uppercase text-[var(--muted)]">
                    Session
                  </p>
                  <p className="mt-1 font-black text-[var(--foreground)]">
                    {formatTimeRange(queue.openingTime, queue.closingTime)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[var(--muted)]">
                    Capacity
                  </p>
                  <p className="mt-1 font-black text-[var(--foreground)]">
                    {pluralize(queue.capacityPerSession, "person", "people")}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[var(--muted)]">
                    Queue link
                  </p>
                  <p className="mt-1 truncate font-black text-[var(--foreground)]">
                    /q/{queue.id}
                  </p>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
