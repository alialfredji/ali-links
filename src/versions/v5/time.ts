/** Dates for version 5. Used at build time and again in the browser. */

const DAY = 86_400_000;
const ZONE = 'Europe/Stockholm';
const rtf = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' });

/** "2026-12-16" is a calendar date. Read it as UTC so it never shifts a day. */
const isDateOnly = (value: string) => value.length === 10;
const zoneOf = (value: string) => (isDateOnly(value) ? 'UTC' : ZONE);

export const timeOf = (value: string) => Date.parse(value);

/** "16 Dec 2026", or "16 Dec" with `year: false`. */
export function fmtDate(value: string, year = true) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(year ? { year: 'numeric' as const } : {}),
    timeZone: zoneOf(value),
  }).format(new Date(value));
}

/** "December 2026". */
export function fmtMonth(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: zoneOf(value),
  }).format(new Date(value));
}

/** The calendar day in Ali's time zone, as "2026-12-16". */
export function dayOf(value: string) {
  if (isDateOnly(value)) return value;
  const parts = new Intl.DateTimeFormat('en-GB', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: ZONE,
  }).formatToParts(new Date(value));
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** "2 days ago", "last week", "3 months ago". Whole calendar days. */
export function relDay(value: string, against: string) {
  const days = Math.round(
    (Date.parse(dayOf(value)) - Date.parse(dayOf(against))) / DAY,
  );
  const n = Math.abs(days);
  if (n < 7) return rtf.format(days, 'day');
  if (n < 35) return rtf.format(Math.round(days / 7), 'week');
  if (n < 365) return rtf.format(Math.round(days / 30), 'month');
  return rtf.format(Math.round(days / 365), 'year');
}

/** "just now", "12 minutes ago", "3 hours ago", "yesterday". */
export function relNow(value: string, now: number) {
  const diff = Math.max(0, now - Date.parse(value));
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return rtf.format(-minutes, 'minute');
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return rtf.format(-hours, 'hour');
  return rtf.format(-Math.floor(hours / 24), 'day');
}

/** The data syncs every night. Older than 36 hours means a sync was missed. */
export const isFresh = (value: string, now: number) =>
  now - Date.parse(value) < 36 * 3_600_000;
