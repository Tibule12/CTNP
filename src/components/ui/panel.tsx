import { cn } from "@/lib/utils";

export function Panel({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-lg border border-[var(--border)] bg-white p-5 shadow-sm",
        className,
      )}
    >
      {children}
    </section>
  );
}
