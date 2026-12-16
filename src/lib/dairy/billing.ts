import { dateInMonth, daysInMonth, monthDates } from "./dates";
import type {
  DayStatus,
  DeliveryRecord,
  Household,
  ISODate,
  Pause,
  PausePhase,
} from "./types";

/** Standard price of milk in rupees per litre (each subscription stores its own copy). */
export const PRICE_PER_LITRE = 56;

export function recordKey(householdId: string, date: ISODate): string {
  return `${householdId}|${date}`;
}

export function isPausedOn(pauses: Pause[], householdId: string, date: ISODate): boolean {
  return pauses.some(
    (p) => p.householdId === householdId && p.startDate <= date && date <= p.endDate,
  );
}

export function pausePhase(pause: Pause, today: ISODate): PausePhase {
  if (pause.endDate < today) return "ended";
  if (pause.startDate > today) return "upcoming";
  return "active";
}

/**
 * What happened (or will happen) for one household on one date,
 * or null when there is neither a delivery record nor a pause for that day.
 */
export function dayStatus(
  householdId: string,
  date: ISODate,
  today: ISODate,
  pauses: Pause[],
  records: Record<string, DeliveryRecord>,
): DayStatus | null {
  const record = records[recordKey(householdId, date)];
  // A completed delivery always counts, even if a pause was added afterwards.
  if (record?.status === "delivered") return "delivered";
  if (record?.status === "paused" || isPausedOn(pauses, householdId, date)) return "paused";
  if (record?.status === "missed") return "missed";
  if (!record) return null;
  if (date > today) return "upcoming";
  if (date === today) return "pending";
  // A past day still marked pending was never delivered, so it is never charged.
  return "missed";
}

export interface BillDay {
  date: ISODate;
  status: DayStatus;
  /** Litres actually delivered that day (0 unless delivered). */
  litres: number;
  /** Litres the household was due that day. */
  planned: number;
}

export interface Bill {
  householdId: string;
  /** First and last day of the month being billed. */
  periodStart: ISODate;
  periodEnd: ISODate;
  litresPerDay: number;
  /** Every day of the month with a delivery record or a pause. */
  scheduledDays: number;
  scheduledLitres: number;
  /** Rupees if every scheduled day were delivered: the bill before adjustments. */
  grossAmount: number;
  pausedLitres: number;
  missedLitres: number;
  /** Today's pending delivery and the days still to come. */
  remainingDays: number;
  remainingLitres: number;
  deliveredDays: number;
  deliveredLitres: number;
  pausedDays: number;
  missedDays: number;
  pendingDays: number;
  pricePerLitre: number;
  /** Rupees payable: completed deliveries only. */
  amount: number;
  /** One entry per day of the month that has a delivery record or a pause, oldest first. */
  days: BillDay[];
}

/**
 * Invoice for the whole month `today` falls in.
 * Only completed deliveries are charged; paused, missed, pending and upcoming days cost nothing.
 */
export function computeBill(
  household: Household,
  today: ISODate,
  pauses: Pause[],
  records: Record<string, DeliveryRecord>,
): Bill {
  const bill: Bill = {
    householdId: household.id,
    periodStart: dateInMonth(today, 1),
    periodEnd: dateInMonth(today, daysInMonth(today)),
    litresPerDay: household.litresPerDay,
    scheduledDays: 0,
    scheduledLitres: 0,
    grossAmount: 0,
    pausedLitres: 0,
    missedLitres: 0,
    remainingDays: 0,
    remainingLitres: 0,
    deliveredDays: 0,
    deliveredLitres: 0,
    pausedDays: 0,
    missedDays: 0,
    pendingDays: 0,
    pricePerLitre: household.pricePerLitre,
    amount: 0,
    days: [],
  };

  for (const date of monthDates(today)) {
    const status = dayStatus(household.id, date, today, pauses, records);
    if (status === null) continue;
    const planned = records[recordKey(household.id, date)]?.litres ?? household.litresPerDay;
    bill.scheduledDays += 1;
    bill.scheduledLitres += planned;
    let litres = 0;
    if (status === "delivered") {
      litres = planned;
      bill.deliveredDays += 1;
      bill.deliveredLitres += litres;
    } else if (status === "paused") {
      bill.pausedDays += 1;
      bill.pausedLitres += planned;
    } else if (status === "missed") {
      bill.missedDays += 1;
      bill.missedLitres += planned;
    } else {
      if (status === "pending") bill.pendingDays += 1;
      bill.remainingDays += 1;
      bill.remainingLitres += planned;
    }
    bill.days.push({ date, status, litres, planned });
  }

  bill.grossAmount = bill.scheduledLitres * household.pricePerLitre;
  bill.amount = bill.deliveredLitres * household.pricePerLitre;
  return bill;
}

export function formatINR(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const [whole = "0", fraction] = rounded.toString().split(".");
  // Indian grouping: last three digits, then pairs.
  const last3 = whole.slice(-3);
  const rest = whole.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  const grouped = rest ? `${rest},${last3}` : last3;
  return `₹${grouped}${fraction ? `.${fraction.padEnd(2, "0")}` : ""}`;
}

export function formatLitres(litres: number): string {
  return `${litres} L`;
}
