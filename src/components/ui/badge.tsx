import { cn } from "@/lib/utils";

const toneClasses = {
  blue: "bg-blue-50 text-blue-800 ring-blue-200",
  gray: "bg-slate-100 text-slate-700 ring-slate-200",
  green: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  red: "bg-red-50 text-red-800 ring-red-200",
};

export function Badge({
  className,
  tone = "gray",
  children,
}: {
  className?: string;
  tone?: keyof typeof toneClasses;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex min-h-7 items-center rounded-full px-3 text-xs font-bold ring-1",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
