// Shapes mirror the database tables planned for the backend stage
// (households, pauses, deliveries), so swapping the data source needs no UI changes.

/** Calendar date as "YYYY-MM-DD". Compares correctly as a plain string. */
export type ISODate = string;

export interface Household {
  id: string;
  familyName: string;
  contactName: string;
  phone: string;
  address: string;
  area: string;
  litresPerDay: number;
  /** Position on the morning delivery route. */
  routeStop: number;
  customerSince: ISODate;
}

export interface Pause {
  id: string;
  householdId: string;
  startDate: ISODate;
  endDate: ISODate;
}

/** What delivery staff record at the doorstep. */
export type DeliveryOutcome = "delivered" | "missed";

export interface DeliveryRecord {
  householdId: string;
  date: ISODate;
  outcome: DeliveryOutcome;
  /** Litres handed over; kept on the record so later quantity changes never rewrite history. */
  litres: number;
}

/** Every state a household's day can be in. */
export type DayStatus = "delivered" | "missed" | "paused" | "pending" | "upcoming";

export type PausePhase = "upcoming" | "active" | "ended";

export interface DairyData {
  households: Household[];
  pauses: Pause[];
  /** Keyed by recordKey(householdId, date). */
  records: Record<string, DeliveryRecord>;
}
