import { createFileRoute } from "@tanstack/react-router";
import { Droplets, IndianRupee, Target } from "lucide-react";

import { Panel, PageHeader, StatCard } from "@/components/dairy/stat-card";
import { formatINR, formatLitres } from "@/lib/dairy/billing";
import { dayOfMonth, formatDay, formatMonth, formatMonthShort } from "@/lib/dairy/dates";
import { buildDailyPerformance } from "@/lib/dairy/selectors";
import { useDairy, useRevenueHistory } from "@/lib/dairy/store";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/owner/analytics")({
  head: () => pageHead("Analytics", "Daily delivery performance and monthly revenue for the dairy."),
  component: Analytics,
});

function Legend({ items }: { items: { label: string; className: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span className={cn("size-2.5 rounded-sm", item.className)} aria-hidden />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

function Analytics() {
  const store = useDairy();
  const days = buildDailyPerformance(store);
  const total = store.households.length;

  const delivered = days.reduce((sum, d) => sum + d.delivered, 0);
  const missed = days.reduce((sum, d) => sum + d.missed, 0);
  const litres = days.reduce((sum, d) => sum + d.litres, 0);
  const revenue = days.reduce((sum, d) => sum + d.revenue, 0);
  const attempted = delivered + missed;
  const successRate = attempted === 0 ? 0 : Math.round((delivered / attempted) * 100);

  const history = useRevenueHistory();
  const months = [
    ...(history.data ?? []).map((m) => ({ ...m, current: false })),
    { month: formatMonthShort(store.today), revenue, current: true },
  ];
  const maxRevenue = Math.max(...months.map((m) => m.revenue), 1);

  return (
    <>
      <PageHeader title="Analytics" description={`Delivery performance and revenue for ${formatMonth(store.today)}.`} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Target} tone="green" label="Delivery success rate" value={`${successRate}%`} hint={`${delivered} delivered · ${missed} missed`} />
        <StatCard icon={Droplets} label="Litres delivered" value={formatLitres(litres)} hint="This month so far" />
        <StatCard
          icon={IndianRupee}
          tone="amber"
          label="Average daily revenue"
          value={formatINR(days.length === 0 ? 0 : Math.round(revenue / days.length))}
          hint={`Over ${days.length} ${days.length === 1 ? "day" : "days"}`}
        />
      </div>

      <Panel
        title="Daily delivery performance"
        description="Households per day, by outcome."
        action={
          <Legend
            items={[
              { label: "Delivered", className: "bg-success" },
              { label: "Missed", className: "bg-destructive" },
              { label: "Paused", className: "bg-warning" },
              { label: "Pending", className: "bg-border" },
            ]}
          />
        }
      >
        <div className="overflow-x-auto p-5">
          <ol className="flex h-56 min-w-[32rem] items-stretch gap-1.5" aria-label="Deliveries per day">
            {days.map((day) => (
              <li
                key={day.date}
                className="flex min-w-0 flex-1 flex-col items-center gap-2"
                title={`${formatDay(day.date)}: ${day.delivered} delivered, ${day.missed} missed, ${day.paused} paused, ${day.pending} pending`}
              >
                <div className="flex w-full flex-1 flex-col-reverse overflow-hidden rounded-md bg-muted">
                  <span className="bg-success" style={{ height: `${(day.delivered / total) * 100}%` }} />
                  <span className="bg-destructive" style={{ height: `${(day.missed / total) * 100}%` }} />
                  <span className="bg-warning" style={{ height: `${(day.paused / total) * 100}%` }} />
                  <span className="bg-border" style={{ height: `${(day.pending / total) * 100}%` }} />
                </div>
                <span className="text-xs tabular-nums text-muted-foreground">{dayOfMonth(day.date)}</span>
                <span className="sr-only">
                  {day.delivered} delivered, {day.missed} missed, {day.paused} paused, {day.pending} pending
                </span>
              </li>
            ))}
          </ol>
        </div>
      </Panel>

      <Panel
        title="Monthly revenue"
        description="Last six months; the current month is still running."
        action={
          <Legend
            items={[
              { label: "Earlier months", className: "bg-primary/35" },
              { label: "This month so far", className: "bg-primary" },
            ]}
          />
        }
      >
        {history.isPending ? (
          <p className="px-5 pt-4 text-sm text-muted-foreground" role="status">Loading earlier months…</p>
        ) : history.isError ? (
          <p className="px-5 pt-4 text-sm text-destructive" role="alert">
            Earlier months could not be loaded. Showing this month only.
          </p>
        ) : null}
        <ol className="flex h-64 items-end gap-3 p-5 sm:gap-6" aria-label="Revenue per month">
          {months.map((m) => (
            <li key={m.month} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
              <span className="text-xs font-semibold tabular-nums text-foreground sm:text-sm">{formatINR(m.revenue)}</span>
              <span
                className={cn("w-full max-w-20 rounded-t-lg", m.current ? "bg-primary" : "bg-primary/35")}
                style={{ height: `${Math.max((m.revenue / maxRevenue) * 75, 2)}%` }}
              />
              <span className="text-xs text-muted-foreground sm:text-sm">{m.month}</span>
            </li>
          ))}
        </ol>
      </Panel>
    </>
  );
}
