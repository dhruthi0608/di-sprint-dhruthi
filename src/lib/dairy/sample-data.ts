import { recordKey, isPausedOn } from "./billing";
import { dateInMonth, dayOfMonth, monthDates } from "./dates";
import type { DairyData, DeliveryRecord, Household, ISODate, Pause } from "./types";

const HOUSEHOLDS: Household[] = [
  {
    id: "hh-sharma",
    familyName: "Sharma",
    contactName: "Anita Sharma",
    phone: "+91 98450 21034",
    address: "#14, 3rd Cross, Kuvempunagar",
    area: "Kuvempunagar",
    litresPerDay: 1,
    routeStop: 1,
    customerSince: "2023-06-01",
  },
  {
    id: "hh-rao",
    familyName: "Rao",
    contactName: "Prakash Rao",
    phone: "+91 99001 45872",
    address: "#221, 7th Main, Kuvempunagar",
    area: "Kuvempunagar",
    litresPerDay: 0.5,
    routeStop: 2,
    customerSince: "2024-01-15",
  },
  {
    id: "hh-iyer",
    familyName: "Iyer",
    contactName: "Lakshmi Iyer",
    phone: "+91 98862 33410",
    address: "#8, Temple Road, Saraswathipuram",
    area: "Saraswathipuram",
    litresPerDay: 2,
    routeStop: 3,
    customerSince: "2022-11-10",
  },
  {
    id: "hh-khan",
    familyName: "Khan",
    contactName: "Imran Khan",
    phone: "+91 97410 66258",
    address: "#52, 2nd Stage, Saraswathipuram",
    area: "Saraswathipuram",
    litresPerDay: 1,
    routeStop: 4,
    customerSince: "2024-08-01",
  },
  {
    id: "hh-gowda",
    familyName: "Gowda",
    contactName: "Manjunath Gowda",
    phone: "+91 98440 79123",
    address: "#103, Kalidasa Road, Jayalakshmipuram",
    area: "Jayalakshmipuram",
    litresPerDay: 1.5,
    routeStop: 5,
    customerSince: "2021-04-20",
  },
  {
    id: "hh-thomas",
    familyName: "Thomas",
    contactName: "Sheeba Thomas",
    phone: "+91 96860 14577",
    address: "#37, 5th Cross, Jayalakshmipuram",
    area: "Jayalakshmipuram",
    litresPerDay: 0.5,
    routeStop: 6,
    customerSince: "2025-02-03",
  },
  {
    id: "hh-bhat",
    familyName: "Bhat",
    contactName: "Suresh Bhat",
    phone: "+91 94480 52096",
    address: "#19, Contour Road, Gokulam",
    area: "Gokulam",
    litresPerDay: 1,
    routeStop: 7,
    customerSince: "2023-09-12",
  },
  {
    id: "hh-reddy",
    familyName: "Reddy",
    contactName: "Kavitha Reddy",
    phone: "+91 99720 38641",
    address: "#76, 3rd Stage, Gokulam",
    area: "Gokulam",
    litresPerDay: 2,
    routeStop: 8,
    customerSince: "2022-07-25",
  },
];

/** Days of the month on which a past delivery was missed, per household. */
const MISSED_DAYS: Record<string, number[]> = {
  "hh-rao": [3],
  "hh-thomas": [7],
  "hh-gowda": [11],
  "hh-bhat": [2],
};

/** Households already served when the app opens, so today's run looks in progress. */
const DELIVERED_TODAY = ["hh-sharma", "hh-rao", "hh-iyer"];

/**
 * Starting data for the month `today` falls in. Deterministic (no randomness),
 * so the server and the browser build exactly the same thing.
 */
export function buildSampleData(today: ISODate): DairyData {
  const pauses: Pause[] = [
    {
      id: "pause-khan",
      householdId: "hh-khan",
      startDate: dateInMonth(today, 5),
      endDate: dateInMonth(today, 9),
    },
    {
      id: "pause-reddy",
      householdId: "hh-reddy",
      startDate: dateInMonth(today, 20),
      endDate: dateInMonth(today, 22),
    },
  ];

  const records: Record<string, DeliveryRecord> = {};
  for (const household of HOUSEHOLDS) {
    const missed = MISSED_DAYS[household.id] ?? [];
    for (const date of monthDates(today)) {
      if (date > today) break;
      if (isPausedOn(pauses, household.id, date)) continue;
      if (date === today && !DELIVERED_TODAY.includes(household.id)) continue;
      const outcome = missed.includes(dayOfMonth(date)) && date < today ? "missed" : "delivered";
      records[recordKey(household.id, date)] = {
        householdId: household.id,
        date,
        outcome,
        litres: outcome === "delivered" ? household.litresPerDay : 0,
      };
    }
  }

  return { households: HOUSEHOLDS.map((h) => ({ ...h })), pauses, records };
}

/** Revenue of earlier months (sample figures), oldest first. */
export const PAST_MONTH_REVENUE = [
  { month: "Jul", revenue: 14280 },
  { month: "Aug", revenue: 15036 },
  { month: "Sep", revenue: 14616 },
  { month: "Oct", revenue: 15512 },
  { month: "Nov", revenue: 14952 },
];
