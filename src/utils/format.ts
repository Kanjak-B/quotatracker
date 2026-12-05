import { DAY_MS } from '../core/quota';
import { strings } from '../strings';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

// French separators: narrow no-break space for thousands, comma for decimals.
const THOUSANDS = ' ';
const DECIMAL = ',';

const pad = (n: number) => String(n).padStart(2, '0');

/** Formats a number the French way (`20 510`, `1 367,33`), trailing zeros removed. */
export function formatNumber(value: number, maxDecimals = 0): string {
  const fixed = Math.abs(value).toFixed(maxDecimals);
  const [integer, decimals = ''] = fixed.split('.');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, THOUSANDS);
  const trimmed = decimals.replace(/0+$/, '');
  const sign = value < 0 && Number(fixed) !== 0 ? '-' : '';
  return `${sign}${grouped}${trimmed ? DECIMAL + trimmed : ''}`;
}

/** `20 510 Mo` (whole MB). */
export function formatMb(value: number): string {
  return `${formatNumber(value)} ${strings.units.mb}`;
}

/** `0,8 jour`, `2,5 jours` (French: singular below 2). */
export function formatDays(value: number): string {
  const unit = Math.abs(value) < 2 ? strings.units.day : strings.units.days;
  return `${formatNumber(value, 1)} ${unit}`;
}

/** `04/12/2026` in local time. */
export function formatDate(ms: number): string {
  const d = new Date(ms);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** `22:00` in local time. */
export function formatTime(ms: number): string {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** `04/12/2026 22:00` in local time. */
export function formatDateTime(ms: number): string {
  return `${formatDate(ms)} ${formatTime(ms)}`;
}

/** `28 déc.` in local time. */
export function formatShortDate(ms: number): string {
  const d = new Date(ms);
  return `${d.getDate()} ${strings.time.months[d.getMonth()]}`;
}

/** `28 déc. 22:00` in local time. */
export function formatShortDateTime(ms: number): string {
  return `${formatShortDate(ms)} ${formatTime(ms)}`;
}

/** `1:05` (minutes:seconds, rounded up). */
export function formatCountdown(ms: number): string {
  const total = Math.ceil(Math.max(0, ms) / 1000);
  return `${Math.floor(total / 60)}:${pad(total % 60)}`;
}

/** `à l'instant`, `il y a 12 min`, `il y a 3 h`, `il y a 2 jours`. */
export function formatRelative(ms: number, now: number): string {
  const elapsed = Math.max(0, now - ms);
  if (elapsed < MINUTE_MS) return strings.time.justNow;
  if (elapsed < HOUR_MS) return strings.time.minutesAgo(Math.floor(elapsed / MINUTE_MS));
  if (elapsed < DAY_MS) return strings.time.hoursAgo(Math.floor(elapsed / HOUR_MS));
  return strings.time.daysAgo(Math.floor(elapsed / DAY_MS));
}
