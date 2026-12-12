import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, IndianRupee, Truck, UserCheck, Users } from "lucide-react";

import { Panel, PageHeader, StatCard } from "@/components/dairy/stat-card";
import { StatusPill } from "@/components/dairy/status-pill";
import { Progress } from "@/components/ui/progress";
import { formatINR, formatLitres, pausePhase } from "@/lib/dairy/billing";
import { formatMonth, formatRange } from "@/lib/dairy/dates";
import { buildTodayRun } from "@/lib/dairy/selectors";
import { useDairy } from "@/lib/dairy/store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/owner/")({
  head: () => pageHead("Owner overview", "Households, today's deliveries and this month's revenue at a glance."),
  component: OwnerOverview,
});

const linkClass = "inline-flex items-center gap-1.5 text-sm font-semibold text-primary-strong hover:underline";

function OwnerOverview() {
  const store = useDairy();
  const run = buildTodayRun(store);
  const revenue = Object.values(store.bills).reduce((sum, bill) => sum + bill.amount, 0);
  const openPauses = store.pauses
    .filter((p) => pausePhase(p, store.today) !== "ended")
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const percent = run.due === 0 ? 0 : Math.round((run.delivered / run.due) * 100);

  return (
    <>
      <PageHeader title="Overview" description={`How the dairy is doing in ${formatMonth(store.today)}.`} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Total households" value={String(store.households.length)} hint="On the delivery route" />
        <StatCard
          icon={UserCheck}
          tone="green"
          label="Active subscriptions"
          value={String(store.households.length - run.paused)}
          hint={run.paused === 0 ? "Nobody paused today" : `${run.paused} paused today`}
        />
        <StatCard
          icon={Truck}
          tone="amber"
          label="Today's deliveries"
          value={`${run.delivered} / ${run.due}`}
          hint={`${run.pending} pending · ${run.missed} missed`}
        />
        <StatCard
          icon={IndianRupee}
          label="Monthly revenue"
          value={formatINR(revenue)}
          hint="Completed deliveries so far"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Today's run"
          description={`${formatLitres(run.litresDelivered)} of ${formatLitres(run.litresPlanned)} delivered`}
          action={
            <Link to="/owner/deliveries" className={linkClass}>
              Track deliveries <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        >
          <div className="px-5 pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">{percent}% complete</span>
              <span className="text-muted-foreground">
                {run.delivered} of {run.due} households
              </span>
            </div>
            <Progress value={percent} className="mt-2 h-2" aria-label="Today's delivery progress" />
          </div>
          <ul className="mt-2 divide-y">
            {run.stops.map(({ household, status }) => (
              <li key={household.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{household.familyName}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {formatLitres(household.litresPerDay)} · {household.area}
                  </p>
                </div>
                <StatusPill status={status} />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="Pauses"
          description="Active and upcoming"
          action={
            <Link to="/owner/pauses" className={linkClass}>
              Manage <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        >
          {openPauses.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">No active or upcoming pauses.</p>
          ) : (
            <ul className="divide-y">
              {openPauses.map((pause) => (
                <li key={pause.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {store.getHousehold(pause.householdId)?.familyName}
                    </p>
                    <p className="text-sm text-muted-foreground">{formatRange(pause.startDate, pause.endDate)}</p>
                  </div>
                  <StatusPill status={pausePhase(pause, store.today)} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
