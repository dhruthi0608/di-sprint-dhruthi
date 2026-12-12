import { Droplet } from "lucide-react";

import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl bg-brand-gradient text-primary-foreground shadow-card",
        className,
      )}
    >
      <Droplet className="size-[55%]" fill="currentColor" strokeWidth={0} aria-hidden />
    </span>
  );
}

export function BrandLogo({ subtitle }: { subtitle?: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <BrandMark />
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-base font-bold tracking-tight text-foreground">DairyFlow</span>
        {subtitle ? (
          <span className="block truncate text-xs font-medium text-muted-foreground">{subtitle}</span>
        ) : null}
      </span>
    </span>
  );
}
