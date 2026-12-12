import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Clock, PauseCircle, XCircle } from "lucide-react";

import { Panel, PageHeader, StatCard } from "@/components/dairy/stat-card";
import { StatusPill } from "@/components/dairy/status-pill";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatLitres } from "@/lib/dairy/billing";
import { formatFullDate } from "@/lib/dairy/dates";
import { buildTodayRun } from "@/lib/dairy/selectors";
import { useDairy } from "@/lib/dairy/store";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

const FILTERS = ["all", "delivered", "pending", "missed"] as const;
type Filter = (typeof FILTERS)[number];

export const Route = createFileRoute("/owner/deliveries")({
  validateSearch: (search: Record<string, unknown>): { status?: Filter } => {
    const status = search["status"];
    return status === "delivered" || status === "pending" || status === "missed" ? { status } : {};
  },
  head: () => pageHead("Delivery tracking", "Which households have been delivered, are pending or were missed today."),
  component: Deliveries,
});

function Deliveries() {
  const store = useDairy();
  const { status = "all" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const run = buildTodayRun(store);
  const stops = run.stops.filter((stop) => status === "all" || stop.status === status);

  return (
    <>
      <PageHeader title="Delivery tracking" description={`Today's run · ${formatFullDate(store.today)}`} />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={CheckCircle2} tone="green" label="Delivered" value={String(run.delivered)} hint={formatLitres(run.litresDelivered)} />
        <StatCard icon={Clock} label="Pending" value={String(run.pending)} hint="Still on the route" />
        <StatCard icon={XCircle} tone="red" label="Missed" value={String(run.missed)} hint="Not charged" />
        <StatCard icon={PauseCircle} tone="amber" label="Paused" value={String(run.paused)} hint="Skipped today" />
      </div>

      <Panel
        title="Today's households"
        description="Update a status here if staff report it by phone."
        action={
          <div className="flex flex-wrap rounded-lg bg-muted p-1" role="group" aria-label="Filter by status">
            {FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={status === filter}
                onClick={() => navigate({ to: ".", search: filter === "all" ? {} : { status: filter } })}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-colors",
                  status === filter ? "bg-background text-foreground shadow-card" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {filter}
              </button>
            ))}
          </div>
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-5">Stop</TableHead>
              <TableHead>Household</TableHead>
              <TableHead className="text-right">Quantity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-5 text-right">Update</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stops.map(({ household, status: stopStatus }) => (
              <TableRow key={household.id}>
                <TableCell className="pl-5 tabular-nums text-muted-foreground">{household.routeStop}</TableCell>
                <TableCell>
                  <p className="font-medium text-foreground">{household.familyName}</p>
                  <p className="text-sm text-muted-foreground">{household.address}</p>
                </TableCell>
                <TableCell className="whitespace-nowrap text-right font-medium tabular-nums">
                  {formatLitres(household.litresPerDay)}
                </TableCell>
                <TableCell>
                  <StatusPill status={stopStatus} />
                </TableCell>
                <TableCell className="pr-5">
                  <div className="flex justify-end">
                    {stopStatus === "paused" ? (
                      <span className="text-sm text-muted-foreground">—</span>
                    ) : (
                      <Select
                        value={stopStatus}
                        onValueChange={(value) =>
                          store.markDelivery(
                            household.id,
                            value === "delivered" || value === "missed" ? value : null,
                          )
                        }
                      >
                        <SelectTrigger className="h-9 w-32" aria-label={`Status for ${household.familyName}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="missed">Missed</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {stops.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  No households with this status.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Panel>
    </>
  );
}
