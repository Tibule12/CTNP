import Link from "next/link";
import { Building2, LayoutDashboard, ListChecks, Monitor } from "lucide-react";

export function AppHeader() {
  return (
    <header className="border-b border-[var(--border)] bg-white">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--primary)] text-sm font-black text-white">
            C
          </span>
          <span>
            <span className="block text-base font-black text-[var(--foreground)]">
              CTNP
            </span>
            <span className="block text-xs font-semibold text-[var(--muted)]">
              Call The Next Person
            </span>
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            href="/"
            className="hidden min-h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold text-[var(--muted)] hover:bg-[var(--surface-strong)] hover:text-[var(--foreground)] sm:flex"
          >
            <ListChecks size={17} />
            Queues
          </Link>
          <Link
            href="/admin"
            className="flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold text-[var(--muted)] hover:bg-[var(--surface-strong)] hover:text-[var(--foreground)]"
          >
            <LayoutDashboard size={17} />
            Admin
          </Link>
          <Link
            href="/display/student-financial-aid"
            className="hidden min-h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold text-[var(--muted)] hover:bg-[var(--surface-strong)] hover:text-[var(--foreground)] md:flex"
          >
            <Monitor size={17} />
            Display
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <AppHeader />
      <main>{children}</main>
    </div>
  );
}

export function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-md bg-[var(--primary)] text-base font-black text-white">
        C
      </span>
      <div>
        <p className="text-sm font-black uppercase text-[var(--primary)]">CTNP</p>
        <p className="text-sm font-semibold text-[var(--muted)]">
          Stay at home until it&apos;s your turn.
        </p>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border)] bg-white p-6 text-center">
      <Building2 className="mb-3 text-[var(--muted)]" size={28} />
      <p className="font-bold text-[var(--foreground)]">{title}</p>
      <p className="mt-1 max-w-md text-sm text-[var(--muted)]">{description}</p>
    </div>
  );
}
