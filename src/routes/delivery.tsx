import { createFileRoute } from "@tanstack/react-router";
import { Check, MapPin, Undo2, X } from "lucide-react";

import { PortalHeader } from "@/components/dairy/portal-header";
import { StatusPill } from "@/components/dairy/status-pill";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatLitres } from "@/lib/dairy/billing";
import { formatFullDate } from "@/lib/dairy/dates";
import { buildTodayRun } from "@/lib/dairy/selectors";
import { useDairy } from "@/lib/dairy/store";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/delivery")({
  head: () => pageHead("Today's delivery run", "Today's households and quantities, with one tap to mark each delivery."),
  component: DeliveryPortal,
});

function DeliveryPortal() {
  const store = useDairy();
  const run = buildTodayRun(store);
  const percent = run.due === 0 ? 0 : Math.round((run.delivered / run.due) * 100);

  return (
    <div className="min-h-screen bg-surface">
      <PortalHeader portal="Delivery staff" />

      <main className="mx-auto w-full max-w-xl space-y-4 px-4 py-5">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{formatFullDate(store.today)}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">Today's run</h1>
        </div>

        <section className="sticky top-[4.5rem] z-10 rounded-2xl bg-brand-gradient p-5 text-primary-foreground shadow-lift" aria-label="Progress">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium opacity-90">Delivered</p>
              <p className="text-3xl font-bold tabular-nums">
                {run.delivered}
                <span className="text-lg font-semibold opacity-90"> / {run.due} homes</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium opacity-90">Litres delivered</p>
              <p className="text-3xl font-bold tabular-nums">
                {run.litresDelivered}
                <span className="text-lg font-semibold opacity-90"> / {run.litresPlanned} L</span>
              </p>
            </div>
          </div>
          <Progress
            value={percent}
            aria-label="Delivery progress"
            className="mt-4 h-2.5 bg-background/25 [&>div]:bg-background"
          />
          <p className="mt-2 text-sm opacity-90">
            {run.pending} pending · {run.missed} missed{run.paused > 0 ? ` · ${run.paused} paused` : ""}
          </p>
        </section>

        <ol className="space-y-3">
          {run.stops.map(({ household, status }) => {
            const done = status === "delivered" || status === "missed";
            return (
              <li
                key={household.id}
                className={cn(
                  "rounded-2xl border bg-card p-4 shadow-card",
                  status === "paused" && "opacity-70",
                )}
              >
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-sm font-bold tabular-nums text-primary-strong">
                    {household.routeStop}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-foreground">{household.familyName}</h2>
                    <p className="flex items-start gap-1 text-sm text-muted-foreground">
                      <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      <span className="min-w-0">{household.address}</span>
                    </p>
                  </div>
                  <p className="whitespace-nowrap text-xl font-bold tabular-nums text-foreground">
                    {formatLitres(household.litresPerDay)}
                  </p>
                </div>

                <div className="mt-4">
                  {status === "paused" ? (
                    <div className="flex items-center justify-between gap-3">
                      <StatusPill status="paused" />
                      <p className="text-sm text-muted-foreground">Skip this home today</p>
                    </div>
                  ) : done ? (
                    <div className="flex items-center justify-between gap-3">
                      <StatusPill status={status} />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => store.markDelivery(household.id, null)}
                        aria-label={`Undo for ${household.familyName}`}
                      >
                        <Undo2 aria-hidden /> Undo
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        className="h-12 bg-success text-success-foreground hover:bg-success/90"
                        onClick={() => store.markDelivery(household.id, "delivered")}
                        aria-label={`Mark ${household.familyName} delivered`}
                      >
                        <Check aria-hidden /> Delivered
                      </Button>
                      <Button
                        variant="outline"
                        className="h-12 border-destructive/30 text-destructive hover:bg-destructive-soft hover:text-destructive"
                        onClick={() => store.markDelivery(household.id, "missed")}
                        aria-label={`Mark ${household.familyName} missed`}
                      >
                        <X aria-hidden /> Missed
                      </Button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {run.due > 0 && run.pending === 0 ? (
          <p className="rounded-2xl bg-success-soft px-4 py-3 text-center text-sm font-semibold text-success-strong">
            Run complete — every home has been marked.
          </p>
        ) : null}
      </main>
    </div>
  );
}
