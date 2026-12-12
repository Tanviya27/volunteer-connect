import type { ReactNode } from "react";
import { Leaf, BookOpen, Users, HeartPulse, PawPrint, type LucideIcon } from "lucide-react";
import type { AppStatus, Cause } from "@/lib/data";
import { cn } from "@/lib/utils";

export const causeIcon: Record<Cause, LucideIcon> = {
  Environment: Leaf, Education: BookOpen, Community: Users, Healthcare: HeartPulse, "Animal Welfare": PawPrint,
};

export function CauseBadge({ cause, className }: { cause: Cause; className?: string }) {
  const Icon = causeIcon[cause];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground", className)}>
      <Icon className="size-3.5" aria-hidden /> {cause}
    </span>
  );
}

const statusStyle: Record<AppStatus, string> = {
  pending: "bg-chart-4/25 text-foreground",
  approved: "bg-primary/15 text-primary",
  completed: "bg-teal/15 text-accent-foreground",
  rejected: "bg-destructive/10 text-destructive",
  withdrawn: "bg-muted text-muted-foreground",
};
export function StatusBadge({ status }: { status: AppStatus }) {
  return <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold capitalize", statusStyle[status])}>{status}</span>;
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-semibold text-foreground md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
      <div className="mb-3 grid size-12 place-items-center rounded-full bg-secondary text-primary"><Icon className="size-6" aria-hidden /></div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("rounded-2xl border bg-card p-5 shadow-card", className)}>{children}</section>;
}

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground hover:border-primary/50")}>
      {children}
    </button>
  );
}

export const fmtDate = (s: string) => new Date(s + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
