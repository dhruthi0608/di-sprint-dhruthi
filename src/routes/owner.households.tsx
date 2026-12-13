import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { Panel, PageHeader } from "@/components/dairy/stat-card";
import { StatusPill } from "@/components/dairy/status-pill";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatINR, formatLitres } from "@/lib/dairy/billing";
import { isPausedToday } from "@/lib/dairy/selectors";
import { useDairy } from "@/lib/dairy/store";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

const FILTERS = ["all", "active", "paused"] as const;
type Filter = (typeof FILTERS)[number];

export const Route = createFileRoute("/owner/households")({
  validateSearch: (search: Record<string, unknown>): { status?: Filter } => {
    const status = search["status"];
    return status === "active" || status === "paused" ? { status } : {};
  },
  head: () => pageHead("Households", "Every subscribed household with its daily quantity, status and bill."),
  component: Households,
});

function Households() {
  const store = useDairy();
  const { status = "all" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState("");

  const rows = store.households
    .map((household) => ({
      household,
      paused: isPausedToday(store, household.id),
      bill: store.bills[household.id],
    }))
    .filter(({ household, paused }) => {
      if (status === "active" && (paused || !household.active)) return false;
      if (status === "paused" && !paused) return false;
      const q = query.trim().toLowerCase();
      return !q || `${household.familyName} ${household.contactName} ${household.area}`.toLowerCase().includes(q);
    });

  return (
    <>
      <PageHeader
        title="Households"
        description={`${store.households.length} households subscribed to daily milk delivery.`}
      />

      <Panel
        title="All households"
        description="Monthly bill counts completed deliveries only."
        action={
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <div className="flex rounded-lg bg-muted p-1" role="group" aria-label="Filter by status">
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
            <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search households"
                aria-label="Search households"
                className="pl-9"
              />
            </div>
          </div>
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-5">Customer</TableHead>
              <TableHead>Area</TableHead>
              <TableHead className="text-right">Daily milk</TableHead>
              <TableHead>Subscription</TableHead>
              <TableHead className="pr-5 text-right">Monthly bill</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ household, paused, bill }) => (
              <TableRow key={household.id}>
                <TableCell className="pl-5">
                  <p className="font-medium text-foreground">{household.familyName}</p>
                  <p className="text-sm text-muted-foreground">{household.contactName}</p>
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{household.area}</TableCell>
                <TableCell className="whitespace-nowrap text-right font-medium tabular-nums">
                  {formatLitres(household.litresPerDay)}
                </TableCell>
                <TableCell>
                  <StatusPill status={!household.active ? "inactive" : paused ? "paused" : "active"} />
                </TableCell>
                <TableCell className="pr-5 text-right font-semibold tabular-nums">
                  {formatINR(bill?.amount ?? 0)}
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  No households match.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Panel>
    </>
  );
}
