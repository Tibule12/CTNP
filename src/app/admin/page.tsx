"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { QRCodeCanvas } from "qrcode.react";
import {
  Bell,
  CheckCircle2,
  Clock,
  ClipboardList,
  DoorOpen,
  ExternalLink,
  LogIn,
  Megaphone,
  Monitor,
  PauseCircle,
  Plus,
  ShieldCheck,
  SkipForward,
  UserCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { PageShell } from "@/components/app-shell";
import { EntryStatusBadge, QueueStatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Panel } from "@/components/ui/panel";
import { Textarea } from "@/components/ui/textarea";
import { useCtnp, useQueue } from "@/hooks/use-ctnp";
import type { ServiceQueue } from "@/lib/types";
import { formatTimeRange } from "@/lib/utils";

const defaultQueueForm = {
  queueName: "",
  organizationName: "",
  department: "",
  capacityPerSession: 50,
  openingTime: "09:00",
  closingTime: "11:00",
  description: "",
};

export default function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState("admin@ctnp.local");
  const [password, setPassword] = useState("password");
  const { queues, createQueue, updateQueueStatus } = useCtnp();
  const [selectedQueueId, setSelectedQueueId] = useState(
    "home-affairs-civic-services",
  );
  const selectedQueue = queues.find((queue) => queue.id === selectedQueueId) ?? queues[0];
  const loginHighlights: { label: string; Icon: LucideIcon }[] = [
    { label: "Create", Icon: Plus },
    { label: "Allocate", Icon: Bell },
    { label: "Serve", Icon: UserCheck },
  ];

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email.trim() && password.trim()) setIsLoggedIn(true);
  }

  if (!isLoggedIn) {
    return (
      <PageShell>
        <section className="mx-auto grid min-h-[calc(100vh-73px)] w-full max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_420px] lg:px-8">
          <div className="flex flex-col justify-center">
            <Badge tone="blue">Administrator access</Badge>
            <h1 className="mt-4 max-w-2xl text-4xl font-black leading-tight text-[var(--foreground)]">
              Manage service queues without making citizens create accounts.
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[var(--muted)]">
              Create queues, control daily capacity, select the next group,
              notify them, and track queue performance from one workspace.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {loginHighlights.map(({ label, Icon }) => (
                <div
                  key={label}
                  className="rounded-lg border border-[var(--border)] bg-white p-4"
                >
                  <Icon className="text-[var(--primary)]" size={22} />
                  <p className="mt-3 font-black">{label}</p>
                </div>
              ))}
            </div>
          </div>
          <Panel className="self-center">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-md bg-[var(--primary)] text-white">
                <ShieldCheck size={24} />
              </span>
              <div>
                <h2 className="text-xl font-black">Admin Login</h2>
                <p className="text-sm text-[var(--muted)]">
                  Firebase Auth ready; demo accepts non-empty credentials.
                </p>
              </div>
            </div>
            <form className="space-y-4" onSubmit={handleLogin}>
              <div className="space-y-2">
                <Label htmlFor="adminEmail">Email</Label>
                <Input
                  id="adminEmail"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="adminPassword">Password</Label>
                <Input
                  id="adminPassword"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" size="lg">
                <LogIn size={18} />
                Login
              </Button>
            </form>
          </Panel>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="border-b border-[var(--border)] bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div>
            <Badge tone="green">Admin workspace</Badge>
            <h1 className="mt-3 text-3xl font-black text-[var(--foreground)]">
              Queue Operations
            </h1>
            <p className="mt-2 text-[var(--muted)]">
              Open service sessions, allocate capacity, and call the next person.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedQueue && (
              <>
                <Button asChild variant="secondary">
                  <Link href={`/q/${selectedQueue.id}`}>
                    Public link
                    <ExternalLink size={17} />
                  </Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href={`/display/${selectedQueue.id}`}>
                    <Monitor size={17} />
                    Display
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[360px_1fr] lg:px-8">
        <div className="order-2 space-y-5 lg:order-1">
          <Panel>
            <h2 className="text-lg font-black">Queues</h2>
            <div className="mt-4 space-y-2">
              {queues.map((queue) => (
                <button
                  key={queue.id}
                  type="button"
                  onClick={() => setSelectedQueueId(queue.id)}
                  className={`flex w-full items-start justify-between gap-3 rounded-md border p-3 text-left transition ${
                    selectedQueue?.id === queue.id
                      ? "border-[var(--primary)] bg-blue-50"
                      : "border-[var(--border)] bg-white hover:bg-[var(--surface-strong)]"
                  }`}
                >
                  <span>
                    <span className="block font-black">{queue.queueName}</span>
                    <span className="block text-xs font-semibold text-[var(--muted)]">
                      {queue.department}
                    </span>
                  </span>
                  <QueueStatusBadge status={queue.status} />
                </button>
              ))}
            </div>
          </Panel>
          <CreateQueuePanel
            onCreate={(queue) => {
              const created = createQueue(queue);
              setSelectedQueueId(created.id);
            }}
          />
        </div>

        <div className="order-1 lg:order-2">
          {selectedQueue ? (
            <QueueOperations
              queue={selectedQueue}
              onStatusChange={(status) => updateQueueStatus(selectedQueue.id, status)}
            />
          ) : (
            <Panel>
              <h2 className="text-xl font-black">No queue selected</h2>
              <p className="mt-2 text-[var(--muted)]">
                Create a queue to start allocation.
              </p>
            </Panel>
          )}
        </div>
      </section>
    </PageShell>
  );
}

function CreateQueuePanel({
  onCreate,
}: {
  onCreate: (queue: Omit<ServiceQueue, "id" | "status" | "createdAt">) => void;
}) {
  const [form, setForm] = useState(defaultQueueForm);
  const [isOpen, setIsOpen] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onCreate({
      ...form,
      capacityPerSession: Number(form.capacityPerSession),
    });
    setForm(defaultQueueForm);
    setIsOpen(false);
  }

  return (
    <Panel>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Plus className="text-[var(--primary)]" size={20} />
          <h2 className="text-lg font-black">Create Queue</h2>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setIsOpen((current) => !current)}
        >
          {isOpen ? "Close" : "New queue"}
        </Button>
      </div>
      {isOpen && (
        <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
          <Field label="Queue Name">
            <Input
              value={form.queueName}
              onChange={(event) =>
                setForm({ ...form, queueName: event.target.value })
              }
              placeholder="Registration Office Queue"
              required
            />
          </Field>
          <Field label="Organization Name">
            <Input
              value={form.organizationName}
              onChange={(event) =>
                setForm({ ...form, organizationName: event.target.value })
              }
              placeholder="Department of Home Affairs"
              required
            />
          </Field>
          <Field label="Department">
            <Input
              value={form.department}
              onChange={(event) =>
                setForm({ ...form, department: event.target.value })
              }
              placeholder="Civic Services"
              required
            />
          </Field>
          <div className="grid gap-3">
            <Field label="Capacity">
              <Input
                type="number"
                min={1}
                value={form.capacityPerSession}
                onChange={(event) =>
                  setForm({
                    ...form,
                    capacityPerSession: Number(event.target.value),
                  })
                }
                required
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Opens">
                <Input
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  pattern="[0-2][0-9]:[0-5][0-9]"
                  placeholder="09:00"
                  value={form.openingTime}
                  onChange={(event) =>
                    setForm({ ...form, openingTime: event.target.value })
                  }
                  required
                />
              </Field>
              <Field label="Closes">
                <Input
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  pattern="[0-2][0-9]:[0-5][0-9]"
                  placeholder="11:00"
                  value={form.closingTime}
                  onChange={(event) =>
                    setForm({ ...form, closingTime: event.target.value })
                  }
                  required
                />
              </Field>
            </div>
          </div>
          <Field label="Description">
            <Textarea
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              placeholder="What this queue is for"
              required
            />
          </Field>
          <Button type="submit" className="w-full">
            <Plus size={17} />
            Create queue
          </Button>
        </form>
      )}
    </Panel>
  );
}

function QueueOperations({
  queue,
  onStatusChange,
}: {
  queue: ServiceQueue;
  onStatusChange: (status: ServiceQueue["status"]) => void;
}) {
  const { snapshot, allocateCapacity, callNextPerson, updateEntryStatus } = useQueue(
    queue.id,
  );
  const [capacity, setCapacity] = useState(queue.capacityPerSession);
  const [notice, setNotice] = useState("");
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const publicUrl =
    typeof window === "undefined"
      ? `${basePath}/q/${queue.id}`
      : `${window.location.origin}${basePath}/q/${queue.id}`;

  const selectedEntries = useMemo(
    () =>
      snapshot?.entries.filter((entry) => entry.status === "selected").slice(0, 12) ??
      [],
    [snapshot],
  );
  const waitingEntries = useMemo(
    () =>
      snapshot?.entries.filter((entry) => entry.status === "waiting").slice(0, 8) ??
      [],
    [snapshot],
  );

  if (!snapshot) return null;

  const { entries, analytics } = snapshot;
  const analyticsCards: { label: string; value: string | number; Icon: LucideIcon }[] = [
    { label: "Total entries", value: analytics.totalEntries, Icon: ClipboardList },
    { label: "Served today", value: analytics.servedToday, Icon: CheckCircle2 },
    { label: "Waiting", value: analytics.waiting, Icon: Users },
    { label: "Average wait", value: `${analytics.averageWaitingMinutes}m`, Icon: Clock },
    { label: "Capacity used", value: `${analytics.capacityUtilization}%`, Icon: Bell },
  ];
  const currentPerson = entries.find(
    (entry) => entry.queueNumber === queue.currentServingNumber,
  );

  function handleAllocate() {
    const selected = allocateCapacity(capacity);
    setNotice(
      selected
        ? `Selection complete: ${selected} person${selected === 1 ? "" : "s"} moved to Selected.`
        : "No waiting users are available for allocation.",
    );
  }

  function handleCallNext() {
    const next = callNextPerson();
    setNotice(
      next
        ? `Now calling Queue #${next.queueNumber}: ${next.fullName}.`
        : "No selected users are waiting to be called.",
    );
  }

  return (
    <div className="space-y-5">
      <Panel>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-black">{queue.queueName}</h2>
              <QueueStatusBadge status={queue.status} />
            </div>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {queue.organizationName} / {queue.department} /{" "}
              {formatTimeRange(queue.openingTime, queue.closingTime)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={queue.status === "open" ? "secondary" : "default"}
              onClick={() => onStatusChange(queue.status === "open" ? "closed" : "open")}
            >
              {queue.status === "open" ? <PauseCircle size={17} /> : <DoorOpen size={17} />}
              {queue.status === "open" ? "Close queue" : "Open queue"}
            </Button>
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {analyticsCards.map(({ label, value, Icon }) => (
          <div
            key={label}
            className="rounded-lg border border-[var(--border)] bg-white p-4"
          >
            <Icon className="text-[var(--primary)]" size={21} />
            <p className="mt-3 text-2xl font-black">{value}</p>
            <p className="text-xs font-bold uppercase text-[var(--muted)]">
              {label}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <Panel>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h3 className="text-xl font-black">Allocate Today&apos;s Capacity</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Marks the earliest waiting queue numbers as selected.
              </p>
            </div>
            <div className="flex w-full gap-2 md:w-auto">
              <Input
                type="number"
                min={1}
                value={capacity}
                onChange={(event) => setCapacity(Number(event.target.value))}
                className="w-28"
              />
              <Button onClick={handleAllocate}>
                <Bell size={17} />
                Select people
              </Button>
            </div>
          </div>
          {notice && (
            <div className="mt-4 rounded-md border border-blue-200 bg-blue-50 p-3 text-sm font-semibold text-blue-900">
              {notice}
              {notice.startsWith("Selection complete") && (
                <p className="mt-2 text-xs font-semibold leading-5 text-blue-800">
                  Demo note: this updates the queue status only. SMS or WhatsApp
                  sending is part of the production notification integration.
                </p>
              )}
            </div>
          )}
        </Panel>

        <Panel>
          <h3 className="text-lg font-black">Citizen Queue Link</h3>
          <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
            This is the page people use to join, get a queue number, and check
            whether they are waiting or selected.
          </p>
          <div className="mt-4 flex justify-center rounded-md border border-[var(--border)] bg-white p-4">
            <QRCodeCanvas value={publicUrl} size={170} />
          </div>
          <p className="mt-3 break-all text-xs font-semibold text-[var(--muted)]">
            {publicUrl}
          </p>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xl font-black">Call Next Person</h3>
              <p className="text-sm text-[var(--muted)]">
                Optional MVP workflow for office counters.
              </p>
            </div>
            <Button onClick={handleCallNext}>
              <Megaphone size={17} />
              Call next
            </Button>
          </div>
          <div className="mt-4 rounded-md border border-[var(--border)] bg-[var(--surface-strong)] p-4">
            <p className="text-xs font-bold uppercase text-[var(--muted)]">
              Current queue number
            </p>
            <p className="mt-1 text-5xl font-black text-[var(--foreground)]">
              #{queue.currentServingNumber ?? "-"}
            </p>
            {currentPerson && (
              <p className="mt-2 text-sm font-semibold text-[var(--muted)]">
                {currentPerson.fullName}
              </p>
            )}
          </div>
          <div className="mt-4 space-y-2">
            {selectedEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-md border border-[var(--border)] bg-white p-3"
              >
                <div>
                  <p className="font-black">#{entry.queueNumber}</p>
                  <p className="text-sm text-[var(--muted)]">{entry.fullName}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => updateEntryStatus(entry.id, "served")}
                  >
                    <UserCheck size={16} />
                    Served
                  </Button>
                  <Button
                    size="icon"
                    variant="secondary"
                    aria-label={`Skip queue number ${entry.queueNumber}`}
                    title="Skip person"
                    onClick={() => updateEntryStatus(entry.id, "skipped")}
                  >
                    <SkipForward size={16} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <h3 className="text-xl font-black">Queue Entries</h3>
          <div className="mt-4 overflow-hidden rounded-md border border-[var(--border)]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--surface-strong)] text-xs uppercase text-[var(--muted)]">
                <tr>
                  <th className="px-3 py-3">Number</th>
                  <th className="px-3 py-3">Name</th>
                  <th className="px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] bg-white">
                {[...selectedEntries, ...waitingEntries].map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-3 py-3 font-black">#{entry.queueNumber}</td>
                    <td className="px-3 py-3">
                      <p className="font-semibold">{entry.fullName}</p>
                      <p className="text-xs text-[var(--muted)]">
                        {entry.phoneNumber}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <EntryStatusBadge status={entry.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-[var(--foreground)]">{label}</span>
      {children}
    </label>
  );
}
