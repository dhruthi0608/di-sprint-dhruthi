import { PRICE_PER_LITRE, dayStatus, isPausedOn, recordKey } from "./billing";
import { monthDates } from "./dates";
import type { DairyData, DayStatus, Household, ISODate } from "./types";

type Snapshot = DairyData & { today: ISODate };

export interface RunStop {
  household: Household;
  status: DayStatus;
}

export interface TodayRun {
  stops: RunStop[];
  /** Households expecting milk today (not paused). */
  due: number;
  delivered: number;
  missed: number;
  pending: number;
  paused: number;
  litresPlanned: number;
  litresDelivered: number;
}

/** Today's delivery route in stop order, with running totals. */
export function buildTodayRun({ households, pauses, records, today }: Snapshot): TodayRun {
  const run: TodayRun = {
    stops: [],
    due: 0,
    delivered: 0,
    missed: 0,
    pending: 0,
    paused: 0,
    litresPlanned: 0,
    litresDelivered: 0,
  };
  for (const household of [...households].sort((a, b) => a.routeStop - b.routeStop)) {
    const status = dayStatus(household.id, today, today, pauses, records);
    run.stops.push({ household, status });
    if (status === "paused") {
      run.paused += 1;
      continue;
    }
    run.due += 1;
    run.litresPlanned += household.litresPerDay;
    if (status === "delivered") {
      run.delivered += 1;
      run.litresDelivered += records[recordKey(household.id, today)]?.litres ?? 0;
    } else if (status === "missed") {
      run.missed += 1;
    } else {
      run.pending += 1;
    }
  }
  return run;
}

export function isPausedToday({ pauses, today }: Snapshot, householdId: string): boolean {
  return isPausedOn(pauses, householdId, today);
}

export interface DayPerformance {
  date: ISODate;
  delivered: number;
  missed: number;
  paused: number;
  pending: number;
  litres: number;
  revenue: number;
}

/** One row per day of the current month up to today. */
export function buildDailyPerformance({ households, pauses, records, today }: Snapshot): DayPerformance[] {
  const days: DayPerformance[] = [];
  for (const date of monthDates(today)) {
    if (date > today) break;
    const day: DayPerformance = { date, delivered: 0, missed: 0, paused: 0, pending: 0, litres: 0, revenue: 0 };
    for (const household of households) {
      const status = dayStatus(household.id, date, today, pauses, records);
      if (status === "delivered") {
        day.delivered += 1;
        day.litres += records[recordKey(household.id, date)]?.litres ?? 0;
      } else if (status === "missed") day.missed += 1;
      else if (status === "paused") day.paused += 1;
      else if (status === "pending") day.pending += 1;
    }
    day.revenue = day.litres * PRICE_PER_LITRE;
    days.push(day);
  }
  return days;
}
