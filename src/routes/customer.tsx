import { createFileRoute } from "@tanstack/react-router";
import { CalendarOff, MapPin, Phone, Play } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { BillBreakdown } from "@/components/dairy/bill-breakdown";
import { PauseDialog } from "@/components/dairy/pause-dialog";
import { PortalHeader } from "@/components/dairy/portal-header";
import { Panel } from "@/components/dairy/stat-card";
import { StatusPill } from "@/components/dairy/status-pill";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatINR, formatLitres, pausePhase } from "@/lib/dairy/billing";
import { daysBetween, formatFullDate, formatMonth, formatRange } from "@/lib/dairy/dates";
import { useDairy } from "@/lib/dairy/store";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/customer")({
  head: () => pageHead("My milk subscription", "Pause or resume delivery, follow your running bill and check past deliveries."),
  component: CustomerPortal,
});

function CustomerPortal() {
  const store = useDairy();
  const [householdId, setHouseholdId] = useState(store.households[0]?.id ?? "");
  const [pauseOpen, setPauseOpen] = useState(false);

  const household = store.getHousehold(householdId);
  const bill = household ? store.bills[household.id] : undefined;
  if (!household || !bill) return null;

  const myPauses = store.pauses
    .filter((p) => p.householdId === household.id)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const activePause = myPauses.find((p) => pausePhase(p, store.today) === "active");
  const upcomingPauses = myPauses.filter((p) => pausePhase(p, store.today) === "upcoming");
  const history = [...bill.days].reverse();

  async function resume() {
    if (!activePause) return;
    if (!(await store.endPause(activePause.id))) return;
    toast.success("Delivery resumed", { description: "Your milk is back on the route from today." });
  }

  return (
    <div className="min-h-screen bg-surface">
      <PortalHeader portal="Customer portal">
        <Select value={householdId} onValueChange={setHouseholdId}>
          <SelectTrigger className="h-9 w-36" aria-label="Signed in as household">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {store.households.map((h) => (
              <SelectItem key={h.id} value={h.id}>
                {h.familyName} family
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </PortalHeader>

      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{formatFullDate(store.today)}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Namaste, {household.contactName.split(" ")[0]}
          </h1>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-2xl border bg-card p-5 shadow-card" aria-label="Profile">
            <div className="flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-gradient text-xl font-bold text-primary-foreground">
                {household.familyName.charAt(0)}
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold text-foreground">{household.contactName}</h2>
                <p className="text-sm text-muted-foreground">
                  Customer since {formatMonth(household.customerSince)}
                </p>
              </div>
            </div>
            <ul className="mt-5 space-y-3 text-sm text-foreground">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                {[household.address, household.area, "Mysuru"].filter(Boolean).join(", ")}
              </li>
              {household.phone ? (
                <li className="flex items-center gap-3">
                  <Phone className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  {household.phone}
                </li>
              ) : null}
            </ul>
          </section>

          <section className="rounded-2xl border bg-card p-5 shadow-card" aria-label="Subscription">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-medium text-muted-foreground">Daily milk</h2>
              <StatusPill status={!household.active ? "inactive" : activePause ? "paused" : "active"} />
            </div>
            <p className="mt-2 text-4xl font-bold tracking-tight tabular-nums text-foreground">
              {household.litresPerDay}
              <span className="ml-1.5 text-lg font-semibold text-muted-foreground">
                {household.litresPerDay === 1 ? "litre" : "litres"} / day
              </span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatINR(household.pricePerLitre)} per litre · {formatINR(household.litresPerDay * household.pricePerLitre)} per delivery
            </p>
            <div className="mt-5">
              {activePause ? (
                <div className="space-y-3">
                  <p className="rounded-xl bg-warning-soft px-3 py-2 text-sm font-medium text-warning-strong">
                    Paused until {formatRange(activePause.endDate, activePause.endDate)}
                  </p>
                  <Button className="w-full" onClick={resume}>
                    <Play aria-hidden /> Resume delivery
                  </Button>
                </div>
              ) : (
                <Button className="w-full" onClick={() => setPauseOpen(true)}>
                  <CalendarOff aria-hidden /> Pause delivery
                </Button>
              )}
            </div>
          </section>

          <section className="rounded-2xl bg-brand-gradient p-5 text-primary-foreground shadow-lift" aria-label="Running bill">
            <h2 className="text-sm font-medium opacity-90">Running bill · {formatMonth(store.today)}</h2>
            <p className="mt-2 text-4xl font-bold tracking-tight tabular-nums">{formatINR(bill.amount)}</p>
            <p className="mt-1 text-sm opacity-90">
              {formatLitres(bill.deliveredLitres)} delivered over {bill.deliveredDays}{" "}
              {bill.deliveredDays === 1 ? "day" : "days"}
            </p>
            <p className="mt-5 rounded-xl bg-background/15 px-3 py-2 text-sm font-medium">
              You only pay for milk that reached your door.
            </p>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6">
            <Panel title="Billing breakdown" description={`${formatMonth(store.today)} so far`}>
              <div className="px-5 pb-5 pt-1">
                <BillBreakdown bill={bill} />
              </div>
            </Panel>

            <Panel
              title="Scheduled pauses"
              description="Days you've asked us to skip"
              action={
                activePause ? null : (
                  <Button variant="outline" size="sm" onClick={() => setPauseOpen(true)}>
                    Add dates
                  </Button>
                )
              }
            >
              {upcomingPauses.length === 0 ? (
                <p className="px-5 py-6 text-center text-sm text-muted-foreground">No upcoming pauses.</p>
              ) : (
                <ul className="divide-y">
                  {upcomingPauses.map((pause) => {
                    const days = daysBetween(pause.startDate, pause.endDate);
                    return (
                      <li key={pause.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3">
                        <div className="min-w-0">
                          <p className="font-medium text-foreground">{formatRange(pause.startDate, pause.endDate)}</p>
                          <p className="text-sm text-muted-foreground">
                            {days} {days === 1 ? "day" : "days"} · not charged
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={async () => {
                            if (!(await store.endPause(pause.id))) return;
                            toast.success("Pause cancelled", { description: "Delivery will continue on those days." });
                          }}
                        >
                          Cancel
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          </div>

          <Panel className="lg:col-span-2" title="Delivery history" description="Most recent first">
            <ul className="divide-y">
              {history.map((day) => (
                <li key={day.date} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-5 py-3">
                  <p className="truncate font-medium text-foreground">{formatFullDate(day.date)}</p>
                  <StatusPill status={day.status} />
                  <p className="w-20 text-right text-sm tabular-nums text-muted-foreground">
                    {day.status === "delivered"
                      ? `${formatLitres(day.litres)} · ${formatINR(day.litres * household.pricePerLitre)}`
                      : formatINR(0)}
                  </p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </main>

      <PauseDialog open={pauseOpen} onOpenChange={setPauseOpen} householdId={household.id} />
    </div>
  );
}
