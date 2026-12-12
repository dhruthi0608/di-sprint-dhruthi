import { monthDates } from "./dates";
import type {
  DayStatus,
  DeliveryRecord,
  Household,
  ISODate,
  Pause,
  PausePhase,
} from "./types";

/** Price of milk in rupees per litre. */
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

/** What happened (or will happen) for one household on one date. */
export function dayStatus(
  householdId: string,
  date: ISODate,
  today: ISODate,
  pauses: Pause[],
  records: Record<string, DeliveryRecord>,
): DayStatus {
  const record = records[recordKey(householdId, date)];
  if (record) return record.outcome;
  if (isPausedOn(pauses, householdId, date)) return "paused";
  if (date > today) return "upcoming";
  if (date === today) return "pending";
  // A past day nobody recorded was never delivered, so it is never charged.
  return "missed";
}

export interface BillDay {
  date: ISODate;
  status: DayStatus;
  /** Litres actually delivered that day (0 unless delivered). */
  litres: number;
}

export interface Bill {
  householdId: string;
  deliveredDays: number;
  deliveredLitres: number;
  pausedDays: number;
  missedDays: number;
  pendingDays: number;
  /** Rupees payable: completed deliveries only. */
  amount: number;
  /** One entry per day of the month up to today. */
  days: BillDay[];
}

/**
 * Running bill for the month `today` falls in.
 * Only completed deliveries are charged; paused, missed and pending days cost nothing.
 */
export function computeBill(
  household: Household,
  today: ISODate,
  pauses: Pause[],
  records: Record<string, DeliveryRecord>,
): Bill {
  const bill: Bill = {
    householdId: household.id,
    deliveredDays: 0,
    deliveredLitres: 0,
    pausedDays: 0,
    missedDays: 0,
    pendingDays: 0,
    amount: 0,
    days: [],
  };

  for (const date of monthDates(today)) {
    if (date > today) break;
    const status = dayStatus(household.id, date, today, pauses, records);
    let litres = 0;
    if (status === "delivered") {
      litres = records[recordKey(household.id, date)]?.litres ?? household.litresPerDay;
      bill.deliveredDays += 1;
      bill.deliveredLitres += litres;
    } else if (status === "paused") {
      bill.pausedDays += 1;
    } else if (status === "missed") {
      bill.missedDays += 1;
    } else if (status === "pending") {
      bill.pendingDays += 1;
    }
    bill.days.push({ date, status, litres });
  }

  bill.amount = bill.deliveredLitres * PRICE_PER_LITRE;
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
