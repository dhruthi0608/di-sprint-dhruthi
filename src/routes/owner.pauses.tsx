import { createFileRoute } from "@tanstack/react-router";
import { CalendarPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PauseDialog } from "@/components/dairy/pause-dialog";
import { Panel, PageHeader } from "@/components/dairy/stat-card";
import { StatusPill } from "@/components/dairy/status-pill";
import { Button } from "@/components/ui/button";
import { formatINR, pausePhase } from "@/lib/dairy/billing";
import { daysBetween, formatRange } from "@/lib/dairy/dates";
import { useDairy } from "@/lib/dairy/store";
import type { Pause, PausePhase } from "@/lib/dairy/types";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/owner/pauses")({
  head: () => pageHead("Pause management", "Active, upcoming and past delivery pauses for every household."),
  component: Pauses,
});

const SECTIONS: { phase: PausePhase; title: string; description: string; empty: string }[] = [
  { phase: "active", title: "Active pauses", description: "Households skipped on today's run.", empty: "No household is paused today." },
  { phase: "upcoming", title: "Upcoming pauses", description: "Scheduled for the coming days.", empty: "No pauses scheduled." },
  { phase: "ended", title: "Past pauses", description: "Already finished; those days were not charged.", empty: "No past pauses this month." },
];

function Pauses() {
  const store = useDairy();
  const [dialogOpen, setDialogOpen] = useState(false);

  async function end(pause: Pause, phase: PausePhase) {
    if (!(await store.endPause(pause.id))) return;
    const family = store.getHousehold(pause.householdId)?.familyName ?? "Household";
    toast.success(phase === "active" ? `${family}: delivery resumed` : `${family}: pause cancelled`);
  }

  return (
    <>
      <PageHeader
        title="Pause management"
        description="Paused days are skipped on the route and left off the bill."
        action={
          <Button onClick={() => setDialogOpen(true)}>
            <CalendarPlus aria-hidden /> Schedule pause
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-3">
        {SECTIONS.map((section) => {
          const pauses = store.pauses
            .filter((p) => pausePhase(p, store.today) === section.phase)
            .sort((a, b) => a.startDate.localeCompare(b.startDate));
          return (
            <Panel key={section.phase} title={section.title} description={section.description}>
              {pauses.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-muted-foreground">{section.empty}</p>
              ) : (
                <ul className="divide-y">
                  {pauses.map((pause) => {
                    const household = store.getHousehold(pause.householdId);
                    const days = daysBetween(pause.startDate, pause.endDate);
                    return (
                      <li key={pause.id} className="space-y-3 px-5 py-4">
                        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">{household?.familyName}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatRange(pause.startDate, pause.endDate)} · {days} {days === 1 ? "day" : "days"}
                            </p>
                          </div>
                          <StatusPill status={section.phase} />
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm text-muted-foreground">
                            {formatINR(days * (household?.litresPerDay ?? 0) * (household?.pricePerLitre ?? 0))} not charged
                          </p>
                          {section.phase === "ended" ? null : (
                            <Button variant="outline" size="sm" onClick={() => end(pause, section.phase)}>
                              {section.phase === "active" ? "Resume delivery" : "Cancel pause"}
                            </Button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          );
        })}
      </div>

      <PauseDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  );
}
