import { School } from '@/types/school';

export type Season = 'summer' | 'winter';
export type RegistrationStatus = 'open' | 'closed' | 'unknown';

const DAY_MS = 86_400_000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}/;

/** Parses the `YYYY-MM-DD` prefix of a CSV date as UTC midnight; NaN when absent or malformed. */
export function parseDate(raw?: string): number {
  if (!raw || !ISO_DATE.test(raw)) return NaN;
  return Date.parse(raw.slice(0, 10));
}

/** Today's local calendar date as UTC midnight, comparable with `parseDate`. */
export function todayMs(): number {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

export function registrationStatus(school: School): RegistrationStatus {
  const status = school.registration_status.trim().toLowerCase();
  return status === 'open' || status === 'closed' ? status : 'unknown';
}

/** Season from the school's name, falling back to the start month (October to March counts as winter). */
export function season(school: School): Season | null {
  const name = school.name.toLowerCase();
  if (name.includes('winter')) return 'winter';
  if (name.includes('summer')) return 'summer';
  const start = parseDate(school.start_date);
  if (isNaN(start)) return null;
  const month = new Date(start).getUTCMonth();
  return month >= 3 && month <= 8 ? 'summer' : 'winter';
}

const fmt = (ms: number, options: Intl.DateTimeFormatOptions) =>
  new Date(ms).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });

export const formatDate = (ms: number) => fmt(ms, { day: 'numeric', month: 'short', year: 'numeric' });
export const formatMonth = (ms: number) => fmt(ms, { month: 'long', year: 'numeric' });
export const formatDay = (ms: number) => fmt(ms, { day: 'numeric' });
export const formatShortMonth = (ms: number) => fmt(ms, { month: 'short' });

/** "6–10 Jul 2026", "28 Dec 2026 – 7 Jan 2027", or the single date when the end is missing. */
export function formatRange(start: number, end: number): string {
  if (isNaN(end) || end === start) return formatDate(start);
  const s = new Date(start);
  const e = new Date(end);
  if (s.getUTCFullYear() !== e.getUTCFullYear()) return `${formatDate(start)} – ${formatDate(end)}`;
  if (s.getUTCMonth() !== e.getUTCMonth()) {
    return `${fmt(start, { day: 'numeric', month: 'short' })} – ${formatDate(end)}`;
  }
  return `${formatDay(start)}–${formatDate(end)}`;
}

export const daysBetween = (from: number, to: number) => Math.round((to - from) / DAY_MS);
