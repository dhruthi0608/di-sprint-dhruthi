import { describe, expect, it } from "vitest";

import { PRICE_PER_LITRE, computeBill, recordKey } from "@/lib/dairy/billing";
import type { DeliveryRecord, DeliveryStatus, Household, Pause } from "@/lib/dairy/types";

const household: Household = {
  id: "1",
  familyName: "Test",
  contactName: "Test",
  phone: "",
  address: "",
  area: "",
  litresPerDay: 1.5,
  pricePerLitre: 56,
  subscriptionStatus: "active",
  active: true,
  routeStop: 1,
  customerSince: "2026-01-01",
};

function records(entries: [string, DeliveryStatus][], litres = 1.5): Record<string, DeliveryRecord> {
  const out: Record<string, DeliveryRecord> = {};
  for (const [date, status] of entries) {
    out[recordKey("1", date)] = { householdId: "1", date, status, litres };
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
    const pauses: Pause[] = [{ id: "p", householdId: "1", startDate: "2026-12-02", endDate: "2026-12-03" }];
    const bill = computeBill(household, "2026-12-04", pauses, records([
      ["2026-12-01", "delivered"],
      ["2026-12-02", "paused"],
      ["2026-12-03", "pending"],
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
    const bill = computeBill(household, "2026-12-02", [], records([
      ["2026-12-01", "delivered"],
      ["2026-12-02", "pending"],
    ]));
    expect(bill.pendingDays).toBe(1);
    expect(bill.amount).toBe(84);
  });

  it("never charges a day that has no delivery record", () => {
    const bill = computeBill(household, "2026-12-10", [], records([["2026-12-10", "delivered"]]));
    expect(bill.days).toHaveLength(1);
    expect(bill.amount).toBe(84);
  });

  it("1 L/day paused from the 5th to the 9th pays for 8 of 13 days", () => {
    const pauses: Pause[] = [{ id: "p", householdId: "1", startDate: "2026-12-05", endDate: "2026-12-09" }];
    const delivered = [1, 2, 3, 4, 10, 11, 12, 13].map(
      (d): [string, DeliveryStatus] => [`2026-12-${String(d).padStart(2, "0")}`, "delivered"],
    );
    const bill = computeBill({ ...household, litresPerDay: 1 }, "2026-12-13", pauses, records(delivered, 1));
    expect(bill.pausedDays).toBe(5);
    expect(bill.deliveredLitres).toBe(8);
    expect(bill.amount).toBe(448);
  });

  it("2 L/day for all of December: 62 L and ₹3,472 before adjustments, then only delivered days are payable", () => {
    const pauses: Pause[] = [{ id: "p", householdId: "1", startDate: "2026-12-20", endDate: "2026-12-22" }];
    const entries = Array.from({ length: 31 }, (_, i): [string, DeliveryStatus] => {
      const day = i + 1;
      const date = `2026-12-${String(day).padStart(2, "0")}`;
      if (day === 4 || day === 9) return [date, "missed"];
      return [date, day < 16 ? "delivered" : "pending"];
    });
    const bill = computeBill({ ...household, litresPerDay: 2 }, "2026-12-16", pauses, records(entries, 2));
    expect(bill.days).toHaveLength(31);
    expect(bill.scheduledLitres).toBe(62);
    expect(bill.grossAmount).toBe(3472);
    expect(bill.deliveredDays).toBe(13);
    expect(bill.missedDays).toBe(2);
    expect(bill.pausedDays).toBe(3);
    expect(bill.remainingDays).toBe(13);
    expect(bill.amount).toBe(13 * 2 * 56);
    expect(bill.amount).toBe(
      bill.grossAmount - (bill.pausedLitres + bill.missedLitres + bill.remainingLitres) * 56,
    );
  });
});
