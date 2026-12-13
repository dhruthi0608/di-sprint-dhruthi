import type { ISODate } from "./types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function parts(date: ISODate): { y: number; m: number; d: number } {
  const [y, m, d] = date.split("-").map(Number);
  return { y: y ?? 1970, m: m ?? 1, d: d ?? 1 };
}

function toISO(y: number, m: number, d: number): ISODate {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toISOString().slice(0, 10);
}

/** Today's date where the dairy operates, so server and browser always agree. */
export function todayInIndia(): ISODate {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function addDays(date: ISODate, days: number): ISODate {
  const { y, m, d } = parts(date);
  return toISO(y, m, d + days);
}

export function dayOfMonth(date: ISODate): number {
  return parts(date).d;
}

export function daysInMonth(date: ISODate): number {
  const { y, m } = parts(date);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** The date for a given day number in the same month as `date`. */
export function dateInMonth(date: ISODate, day: number): ISODate {
  const { y, m } = parts(date);
  return toISO(y, m, day);
}

/** First day of the month `offset` months away from the month of `date`. */
export function monthStart(date: ISODate, offset = 0): ISODate {
  const { y, m } = parts(date);
  return toISO(y, m + offset, 1);
}

/** "Dec" */
export function formatMonthShort(date: ISODate): string {
  return MONTHS[parts(date).m - 1] ?? "";
}

/** Every date of the month `date` falls in. */
export function monthDates(date: ISODate): ISODate[] {
  return Array.from({ length: daysInMonth(date) }, (_, i) => dateInMonth(date, i + 1));
}

export function daysBetween(start: ISODate, end: ISODate): number {
  const a = parts(start);
  const b = parts(end);
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86_400_000) + 1;
}

/** "13 Dec" */
export function formatDay(date: ISODate): string {
  const { m, d } = parts(date);
  return `${d} ${MONTHS[m - 1] ?? ""}`;
}

/** "Sun, 13 Dec 2026" */
export function formatFullDate(date: ISODate): string {
  const { y, m, d } = parts(date);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] ?? "";
  return `${weekday}, ${d} ${MONTHS[m - 1] ?? ""} ${y}`;
}

/** "December 2026" */
export function formatMonth(date: ISODate): string {
  const { y, m } = parts(date);
  return `${MONTHS_LONG[m - 1] ?? ""} ${y}`;
}

/** "5 – 9 Dec" or "30 Dec – 2 Jan" */
export function formatRange(start: ISODate, end: ISODate): string {
  if (start === end) return formatDay(start);
  const a = parts(start);
  const b = parts(end);
  if (a.m === b.m && a.y === b.y) return `${a.d} – ${formatDay(end)}`;
  return `${formatDay(start)} – ${formatDay(end)}`;
}

/** Local Date for calendar widgets, and back. */
export function toLocalDate(date: ISODate): Date {
  const { y, m, d } = parts(date);
  return new Date(y, m - 1, d);
}

export function fromLocalDate(date: Date): ISODate {
  return toISO(date.getFullYear(), date.getMonth() + 1, date.getDate());
}
