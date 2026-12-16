import { StatusPill } from "@/components/dairy/status-pill";
import { formatINR, formatLitres, type Bill } from "@/lib/dairy/billing";
import { formatFullDate, formatRange } from "@/lib/dairy/dates";

function days(count: number): string {
  return `${count} ${count === 1 ? "day" : "days"}`;
}

function Line({ label, detail, value, charged = false }: { label: string; detail: string; value: string; charged?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <dt className="min-w-0">
        <span className="font-medium text-foreground">{label}</span>
        <span className="block text-muted-foreground">{detail}</span>
      </dt>
      <dd className={`shrink-0 font-semibold tabular-nums ${charged ? "text-foreground" : "text-muted-foreground"}`}>
        {value}
      </dd>
    </div>
  );
}

/** The month's invoice: what was scheduled, what is taken off, and what is payable. */
export function BillBreakdown({ bill }: { bill: Bill }) {
  const price = bill.pricePerLitre;
  const off = (litres: number) => (litres > 0 ? `− ${formatINR(litres * price)}` : formatINR(0));
  return (
    <dl className="divide-y text-sm">
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 pb-3">
        {[
          ["Billing period", formatRange(bill.periodStart, bill.periodEnd)],
          ["Daily quantity", formatLitres(bill.litresPerDay)],
          ["Price per litre", formatINR(price)],
          ["Scheduled quantity", formatLitres(bill.scheduledLitres)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-semibold tabular-nums text-foreground">{value}</dd>
          </div>
        ))}
      </div>
      <Line
        charged
        label="Bill before adjustments"
        detail={`${days(bill.scheduledDays)} · ${formatLitres(bill.scheduledLitres)} × ${formatINR(price)}`}
        value={formatINR(bill.grossAmount)}
      />
      <Line
        label="Paused days"
        detail={`${days(bill.pausedDays)} · ${formatLitres(bill.pausedLitres)} · not charged`}
        value={off(bill.pausedLitres)}
      />
      <Line
        label="Missed deliveries"
        detail={`${days(bill.missedDays)} · ${formatLitres(bill.missedLitres)} · not charged`}
        value={off(bill.missedLitres)}
      />
      <Line
        label="Not delivered yet"
        detail={`${days(bill.remainingDays)} · ${formatLitres(bill.remainingLitres)} · charged once delivered`}
        value={off(bill.remainingLitres)}
      />
      <Line
        charged
        label="Delivered litres"
        detail={`${bill.deliveredDays} ${bill.deliveredDays === 1 ? "delivery" : "deliveries"} · ${formatLitres(bill.deliveredLitres)} × ${formatINR(price)}`}
        value={formatINR(bill.amount)}
      />
      <div className="flex items-center justify-between gap-4 pt-4">
        <dt className="text-base font-semibold text-foreground">Amount payable</dt>
        <dd className="text-xl font-bold tabular-nums text-primary-strong">{formatINR(bill.amount)}</dd>
      </div>
    </dl>
  );
}

/** Every day of the billing month, first to last, with the month's total underneath. */
export function DeliveryHistory({ bill }: { bill: Bill }) {
  return (
    <>
      <ul className="divide-y">
        {bill.days.map((day) => (
          <li key={day.date} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-5 py-3">
            <p className="truncate font-medium text-foreground">{formatFullDate(day.date)}</p>
            <StatusPill status={day.status} />
            <p className="w-24 text-right text-sm tabular-nums text-muted-foreground">
              {day.status === "delivered"
                ? `${formatLitres(day.litres)} · ${formatINR(day.litres * bill.pricePerLitre)}`
                : formatINR(0)}
            </p>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-4 border-t bg-surface px-5 py-4">
        <div className="min-w-0">
          <p className="font-semibold text-foreground">Total for {formatRange(bill.periodStart, bill.periodEnd)}</p>
          <p className="text-sm text-muted-foreground">
            {formatLitres(bill.deliveredLitres)} delivered × {formatINR(bill.pricePerLitre)} ·{" "}
            {days(bill.pausedDays + bill.missedDays)} not charged
          </p>
        </div>
        <p className="shrink-0 text-xl font-bold tabular-nums text-primary-strong">{formatINR(bill.amount)}</p>
      </div>
    </>
  );
}
