import { PRICE_PER_LITRE, formatINR, formatLitres, type Bill } from "@/lib/dairy/billing";

/** The four lines every household sees on its bill. */
export function BillBreakdown({ bill }: { bill: Bill }) {
  return (
    <dl className="divide-y text-sm">
      <div className="flex items-center justify-between gap-4 py-3">
        <dt>
          <span className="font-medium text-foreground">Delivered litres</span>
          <span className="block text-muted-foreground">
            {bill.deliveredDays} {bill.deliveredDays === 1 ? "delivery" : "deliveries"} ·{" "}
            {formatLitres(bill.deliveredLitres)} × {formatINR(PRICE_PER_LITRE)}
          </span>
        </dt>
        <dd className="font-semibold tabular-nums text-foreground">{formatINR(bill.amount)}</dd>
      </div>
      <div className="flex items-center justify-between gap-4 py-3">
        <dt>
          <span className="font-medium text-foreground">Paused days</span>
          <span className="block text-muted-foreground">
            {bill.pausedDays} {bill.pausedDays === 1 ? "day" : "days"} · not charged
          </span>
        </dt>
        <dd className="font-semibold tabular-nums text-muted-foreground">{formatINR(0)}</dd>
      </div>
      <div className="flex items-center justify-between gap-4 py-3">
        <dt>
          <span className="font-medium text-foreground">Missed deliveries</span>
          <span className="block text-muted-foreground">
            {bill.missedDays} {bill.missedDays === 1 ? "day" : "days"} · not charged
          </span>
        </dt>
        <dd className="font-semibold tabular-nums text-muted-foreground">{formatINR(0)}</dd>
      </div>
      <div className="flex items-center justify-between gap-4 pt-4">
        <dt className="text-base font-semibold text-foreground">Amount payable</dt>
        <dd className="text-xl font-bold tabular-nums text-primary-strong">{formatINR(bill.amount)}</dd>
      </div>
    </dl>
  );
}
