import { cn } from "@/lib/utils";

export type PillTone = "success" | "danger" | "warning" | "info" | "neutral";

const TONES: Record<PillTone, string> = {
  success: "bg-success-soft text-success-strong",
  danger: "bg-destructive-soft text-destructive",
  warning: "bg-warning-soft text-warning-strong",
  info: "bg-primary-soft text-primary-strong",
  neutral: "bg-muted text-muted-foreground",
};

const DOTS: Record<PillTone, string> = {
  success: "bg-success",
  danger: "bg-destructive",
  warning: "bg-warning",
  info: "bg-primary",
  neutral: "bg-muted-foreground",
};

/** Labels and colours for every status word the app shows. */
const STATUSES = {
  delivered: { label: "Delivered", tone: "success" },
  missed: { label: "Missed", tone: "danger" },
  paused: { label: "Paused", tone: "warning" },
  pending: { label: "Pending", tone: "neutral" },
  upcoming: { label: "Upcoming", tone: "info" },
  active: { label: "Active", tone: "success" },
  ended: { label: "Ended", tone: "neutral" },
  inactive: { label: "Inactive", tone: "neutral" },
} as const satisfies Record<string, { label: string; tone: PillTone }>;

export type StatusName = keyof typeof STATUSES;

export function StatusPill({ status, className }: { status: StatusName; className?: string }) {
  const { label, tone } = STATUSES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
        TONES[tone],
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", DOTS[tone])} aria-hidden />
      {label}
    </span>
  );
}
