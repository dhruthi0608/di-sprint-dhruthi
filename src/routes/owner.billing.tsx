import { createFileRoute } from "@tanstack/react-router";
import { Droplets, IndianRupee, ReceiptText } from "lucide-react";
import { useState } from "react";

import { BillBreakdown, DeliveryHistory } from "@/components/dairy/bill-breakdown";
import { Panel, PageHeader, StatCard } from "@/components/dairy/stat-card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PRICE_PER_LITRE, formatINR, formatLitres } from "@/lib/dairy/billing";
import { formatDay, formatMonth } from "@/lib/dairy/dates";
import { useDairy } from "@/lib/dairy/store";
import type { Household } from "@/lib/dairy/types";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/owner/billing")({
  head: () => pageHead("Monthly billing", "Household-wise invoices for the month, charged on completed deliveries only."),
  component: Billing,
});

function invoiceNumber(household: Household, today: string) {
  return `DF-${today.slice(0, 7).replace("-", "")}-${String(household.routeStop).padStart(3, "0")}`;
}

function Billing() {
  const store = useDairy();
  const [openId, setOpenId] = useState<string | null>(null);
  const bills = Object.values(store.bills);
  const total = bills.reduce((sum, b) => sum + b.amount, 0);
  const litres = bills.reduce((sum, b) => sum + b.deliveredLitres, 0);
  const notCharged = bills.reduce((sum, b) => sum + b.pausedDays + b.missedDays, 0);
  const open = openId ? store.getHousehold(openId) : undefined;
  const openBill = open ? store.bills[open.id] : undefined;

  return (
    <>
      <PageHeader
        title="Monthly billing"
        description={`Invoices for ${formatMonth(store.today)}, running up to ${formatDay(store.today)}.`}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={IndianRupee} label="Total billed" value={formatINR(total)} hint={`At ${formatINR(PRICE_PER_LITRE)} per litre`} />
        <StatCard icon={Droplets} tone="green" label="Litres delivered" value={formatLitres(litres)} hint="Completed deliveries" />
        <StatCard icon={ReceiptText} tone="amber" label="Days not charged" value={String(notCharged)} hint="Paused or missed" />
      </div>

      <Panel title="Household invoices" description="Paused and missed days are never charged.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-5">Invoice</TableHead>
              <TableHead>Household</TableHead>
              <TableHead className="text-right">Delivered</TableHead>
              <TableHead className="text-right">Paused days</TableHead>
              <TableHead className="text-right">Missed</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="pr-5" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {store.households.map((household) => {
              const bill = store.bills[household.id];
              if (!bill) return null;
              return (
                <TableRow key={household.id}>
                  <TableCell className="whitespace-nowrap pl-5 font-mono text-xs text-muted-foreground">
                    {invoiceNumber(household, store.today)}
                  </TableCell>
                  <TableCell className="font-medium text-foreground">{household.familyName}</TableCell>
                  <TableCell className="whitespace-nowrap text-right tabular-nums">{formatLitres(bill.deliveredLitres)}</TableCell>
                  <TableCell className="text-right tabular-nums">{bill.pausedDays}</TableCell>
                  <TableCell className="text-right tabular-nums">{bill.missedDays}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{formatINR(bill.amount)}</TableCell>
                  <TableCell className="pr-5 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setOpenId(household.id)}
                      aria-label={`View invoice for ${household.familyName}`}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Panel>

      <Dialog open={Boolean(open)} onOpenChange={(next) => (next ? null : setOpenId(null))}>
        <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
          {open && openBill ? (
            <>
              <DialogHeader>
                <DialogTitle>Invoice · {open.familyName} household</DialogTitle>
                <DialogDescription>
                  {invoiceNumber(open, store.today)} · {formatMonth(store.today)} · {open.address}
                </DialogDescription>
              </DialogHeader>
              <BillBreakdown bill={openBill} />
              <h3 className="text-sm font-semibold text-foreground">Daily delivery history</h3>
              <div className="overflow-hidden rounded-xl border">
                <DeliveryHistory bill={openBill} />
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
