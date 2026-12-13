// What the screens work with. src/lib/dairy/api.ts maps the database tables
// (households, subscriptions, pauses, deliveries) into these shapes.

/** Calendar date as "YYYY-MM-DD". Compares correctly as a plain string. */
export type ISODate = string;

export interface Household {
  id: string;
  familyName: string;
  contactName: string;
  phone: string;
  address: string;
  area: string;
  /** Daily quantity from the household's subscription. */
  litresPerDay: number;
  /** Rupees per litre from the household's subscription. */
  pricePerLitre: number;
  /** Subscription status exactly as stored, e.g. "active". */
  subscriptionStatus: string;
  /** True when the subscription is active and has started. */
  active: boolean;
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

/** The status column of a delivery row. */
export type DeliveryStatus = "pending" | "delivered" | "missed" | "paused";

export interface DeliveryRecord {
  householdId: string;
  date: ISODate;
  status: DeliveryStatus;
  /** Litres for that day; kept on the record so later quantity changes never rewrite history. */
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
