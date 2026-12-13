// Every database call the app makes. Table and column names here are the ones in the
// database (households, subscriptions, pauses, deliveries); the rest of the app only
// sees the shapes in ./types.
import { supabase } from "@/integrations/supabase/client";

import { isPausedOn, pausePhase, recordKey } from "./billing";
import { addDays, dateInMonth, daysInMonth, formatMonthShort, monthStart } from "./dates";
import type { DairyData, DeliveryRecord, DeliveryStatus, Household, ISODate, Pause } from "./types";

const PAGE = 1000;
const DELIVERY_KEY = "household_id,delivery_date";

function fail(action: string, error: { message: string; code?: string }): Error {
  console.error(`[dairy] ${action} failed`, error);
  if (error.code === "42501") {
    return new Error(`${action}: the database's access rules did not allow this.`);
  }
  if (error.code === "23505") {
    return new Error(`${action}: this entry already exists.`);
  }
  return new Error(`${action}: ${error.message}`);
}

function toStatus(value: string): DeliveryStatus {
  return value === "delivered" || value === "missed" || value === "paused" ? value : "pending";
}

interface DeliveryRow {
  household_id: number;
  delivery_date: string;
  quantity: number;
  status: string;
}

/** Reads delivery rows page by page, so months with more than 1000 rows are complete. */
async function fetchDeliveries(from: ISODate, to: ISODate, onlyDelivered = false): Promise<DeliveryRow[]> {
  const rows: DeliveryRow[] = [];
  for (let offset = 0; ; offset += PAGE) {
    let query = supabase
      .from("deliveries")
      .select("household_id, delivery_date, quantity, status")
      .gte("delivery_date", from)
      .lte("delivery_date", to);
    if (onlyDelivered) query = query.eq("status", "delivered");
    const { data, error } = await query.order("id").range(offset, offset + PAGE - 1);
    if (error) throw fail("Loading deliveries", error);
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}

/**
 * Everything the portals need for the month `today` falls in.
 * Also creates today's delivery row for any active household that has none yet
 * (paused households get a "paused" row), without ever duplicating a row.
 */
export async function fetchDairyData(today: ISODate): Promise<DairyData> {
  const from = dateInMonth(today, 1);
  const to = dateInMonth(today, daysInMonth(today));

  const [householdRes, subscriptionRes, pauseRes, deliveryRows] = await Promise.all([
    supabase.from("households").select("*").order("id"),
    supabase.from("subscriptions").select("*"),
    supabase.from("pauses").select("*").neq("status", "cancelled").gte("end_date", from).order("start_date"),
    fetchDeliveries(from, to),
  ]);
  if (householdRes.error) throw fail("Loading households", householdRes.error);
  if (subscriptionRes.error) throw fail("Loading subscriptions", subscriptionRes.error);
  if (pauseRes.error) throw fail("Loading pauses", pauseRes.error);

  const subscriptions = new Map(subscriptionRes.data.map((s) => [s.household_id, s]));

  const households: Household[] = householdRes.data.map((row, index) => {
    const subscription = subscriptions.get(row.id);
    const status = subscription?.status ?? row.subscription_status;
    const start = subscription?.start_date ?? (row.created_at ?? today).slice(0, 10);
    return {
      id: String(row.id),
      familyName: row.name,
      contactName: row.full_name ?? row.name,
      phone: row.phone ?? "",
      address: row.address ?? "",
      area: row.area ?? "",
      litresPerDay: Number(subscription?.daily_quantity ?? row.daily_quantity),
      pricePerLitre: Number(subscription?.price_per_litre ?? 56),
      subscriptionStatus: status,
      active: status === "active" && row.subscription_status === "active" && start <= today,
      routeStop: index + 1,
      customerSince: start,
    };
  });

  const pauses: Pause[] = pauseRes.data.map((row) => ({
    id: String(row.id),
    householdId: String(row.household_id),
    startDate: row.start_date,
    endDate: row.end_date,
  }));

  const records: Record<string, DeliveryRecord> = {};
  for (const row of deliveryRows) {
    const householdId = String(row.household_id);
    records[recordKey(householdId, row.delivery_date)] = {
      householdId,
      date: row.delivery_date,
      status: toStatus(row.status),
      litres: Number(row.quantity),
    };
  }

  const missing = households
    .filter((h) => h.active && !records[recordKey(h.id, today)])
    .map((h) => ({
      household_id: Number(h.id),
      delivery_date: today,
      quantity: h.litresPerDay,
      status: isPausedOn(pauses, h.id, today) ? "paused" : "pending",
    }));
  if (missing.length > 0) {
    const { error } = await supabase
      .from("deliveries")
      .upsert(missing, { onConflict: DELIVERY_KEY, ignoreDuplicates: true });
    if (error) throw fail("Creating today's delivery list", error);
    for (const row of missing) {
      const householdId = String(row.household_id);
      records[recordKey(householdId, today)] = {
        householdId,
        date: today,
        status: toStatus(row.status),
        litres: row.quantity,
      };
    }
  }

  return { households, pauses, records };
}

/** Sets the status of one household's delivery for one day (one row per household and day). */
export async function saveDeliveryStatus(
  householdId: string,
  date: ISODate,
  litres: number,
  status: DeliveryStatus,
): Promise<void> {
  const { error } = await supabase
    .from("deliveries")
    .upsert(
      { household_id: Number(householdId), delivery_date: date, quantity: litres, status },
      { onConflict: DELIVERY_KEY },
    );
  if (error) throw fail("Saving the delivery", error);
}

/** Saves a pause and marks any not-yet-delivered rows inside it as paused. */
export async function createPause(householdId: string, startDate: ISODate, endDate: ISODate): Promise<void> {
  const household_id = Number(householdId);
  const { error } = await supabase
    .from("pauses")
    .insert({ household_id, start_date: startDate, end_date: endDate, status: "scheduled", reason: "Customer requested pause" });
  if (error) {
    throw error.code === "23505"
      ? new Error("Those exact dates are already paused for this household.")
      : fail("Saving the pause", error);
  }
  const sync = await supabase
    .from("deliveries")
    .update({ status: "paused" })
    .eq("household_id", household_id)
    .eq("status", "pending")
    .gte("delivery_date", startDate)
    .lte("delivery_date", endDate);
  if (sync.error) throw fail("Updating deliveries for the pause", sync.error);
}

/**
 * Cancels an upcoming pause, or ends an active one so delivery resumes today.
 * Days already skipped stay paused; delivery rows from today onwards go back to pending.
 */
export async function endPauseEarly(pause: Pause, today: ISODate): Promise<void> {
  const phase = pausePhase(pause, today);
  if (phase === "ended") return;

  const id = Number(pause.id);
  const keepPastDays = phase === "active" && pause.startDate < today;
  const { error } = keepPastDays
    ? await supabase.from("pauses").update({ end_date: addDays(today, -1), status: "completed" }).eq("id", id)
    : await supabase.from("pauses").update({ status: "cancelled" }).eq("id", id);
  if (error) throw fail("Updating the pause", error);

  const resumeFrom = pause.startDate > today ? pause.startDate : today;
  const sync = await supabase
    .from("deliveries")
    .update({ status: "pending" })
    .eq("household_id", Number(pause.householdId))
    .eq("status", "paused")
    .gte("delivery_date", resumeFrom)
    .lte("delivery_date", pause.endDate);
  if (sync.error) throw fail("Updating deliveries after the pause", sync.error);
}

export interface MonthRevenue {
  month: string;
  revenue: number;
}

/** Revenue from completed deliveries for the five months before the current one, oldest first. */
export async function fetchRevenueHistory(
  today: ISODate,
  priceByHousehold: Record<string, number>,
): Promise<MonthRevenue[]> {
  const from = monthStart(today, -5);
  const to = addDays(monthStart(today), -1);
  const rows = await fetchDeliveries(from, to, true);

  const totals = new Map<string, number>();
  for (const row of rows) {
    const key = row.delivery_date.slice(0, 7);
    const price = priceByHousehold[String(row.household_id)] ?? 56;
    totals.set(key, (totals.get(key) ?? 0) + Number(row.quantity) * price);
  }
  return [-5, -4, -3, -2, -1].map((offset) => {
    const start = monthStart(today, offset);
    return { month: formatMonthShort(start), revenue: totals.get(start.slice(0, 7)) ?? 0 };
  });
}
