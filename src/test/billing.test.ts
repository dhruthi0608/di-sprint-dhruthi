import { describe, expect, it } from "vitest";

import { PRICE_PER_LITRE, computeBill, recordKey } from "@/lib/dairy/billing";
import { buildSampleData } from "@/lib/dairy/sample-data";
import type { DeliveryRecord, Household, Pause } from "@/lib/dairy/types";

const household: Household = {
  id: "h1",
  familyName: "Test",
  contactName: "Test",
  phone: "",
  address: "",
  area: "",
  litresPerDay: 1.5,
  routeStop: 1,
  customerSince: "2026-01-01",
};

function records(entries: [string, "delivered" | "missed"][]): Record<string, DeliveryRecord> {
  const out: Record<string, DeliveryRecord> = {};
  for (const [date, outcome] of entries) {
    out[recordKey("h1", date)] = {
      householdId: "h1",
      date,
      outcome,
      litres: outcome === "delivered" ? 1.5 : 0,
    };
  }
  return out;
}

describe("billing rules", () => {
  it("charges ₹56 per litre", () => {
    expect(PRICE_PER_LITRE).toBe(56);
    const bill = computeBill(household, "2026-12-02", [], records([
      ["2026-12-01", "delivered"],
      ["2026-12-02", "delivered"],
    ]));
    expect(bill.deliveredLitres).toBe(3);
    expect(bill.amount).toBe(168);
  });

  it("does not charge paused days", () => {
    const pauses: Pause[] = [{ id: "p", householdId: "h1", startDate: "2026-12-02", endDate: "2026-12-03" }];
    const bill = computeBill(household, "2026-12-04", pauses, records([
      ["2026-12-01", "delivered"],
      ["2026-12-04", "delivered"],
    ]));
    expect(bill.pausedDays).toBe(2);
    expect(bill.amount).toBe(2 * 1.5 * 56);
  });

  it("does not charge missed deliveries", () => {
    const bill = computeBill(household, "2026-12-02", [], records([
      ["2026-12-01", "delivered"],
      ["2026-12-02", "missed"],
    ]));
    expect(bill.missedDays).toBe(1);
    expect(bill.amount).toBe(84);
  });

  it("charges only completed deliveries, not pending ones", () => {
    const bill = computeBill(household, "2026-12-02", [], records([["2026-12-01", "delivered"]]));
    expect(bill.pendingDays).toBe(1);
    expect(bill.amount).toBe(84);
  });

  it("sample data: Khan (1 L/day, paused 5th to 9th) pays for 8 of 13 days", () => {
    const today = "2026-12-13";
    const data = buildSampleData(today);
    const khan = data.households.find((h) => h.familyName === "Khan")!;
    // Today's delivery is still pending in the sample, so complete it first.
    data.records[recordKey(khan.id, today)] = { householdId: khan.id, date: today, outcome: "delivered", litres: 1 };
    const bill = computeBill(khan, today, data.pauses, data.records);
    expect(bill.pausedDays).toBe(5);
    expect(bill.deliveredLitres).toBe(8);
    expect(bill.amount).toBe(448);
  });
});
