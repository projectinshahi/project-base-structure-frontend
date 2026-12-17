import { formats } from '@/config/formats';

/** Formatting helpers built on Intl, using the defaults in src/config/formats.ts. */

const toDate = (value: Date | string | number) => (value instanceof Date ? value : new Date(value));
const withZone = (options: Intl.DateTimeFormatOptions): Intl.DateTimeFormatOptions =>
  formats.timeZone ? { ...options, timeZone: formats.timeZone } : options;

export function formatDate(
  value: Date | string | number,
  options: Intl.DateTimeFormatOptions = formats.date,
) {
  return new Intl.DateTimeFormat(formats.locale, withZone(options)).format(toDate(value));
}

export const formatDateTime = (value: Date | string | number) =>
  formatDate(value, formats.dateTime);
export const formatTime = (value: Date | string | number) => formatDate(value, formats.time);

export function formatCurrency(amount: number, currency: string = formats.currency) {
  return new Intl.NumberFormat(formats.locale, { style: 'currency', currency }).format(amount);
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(formats.locale, options).format(value);
}

/** "3 minutes ago", "in 2 days". */
export function formatRelative(value: Date | string | number, now: Date = new Date()) {
  const seconds = Math.round((toDate(value).getTime() - now.getTime()) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['week', 604_800],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ];
  const rtf = new Intl.RelativeTimeFormat(formats.locale, { numeric: 'auto' });
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return rtf.format(seconds, 'second');
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes.toString()} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${formatNumber(value, { maximumFractionDigits: value < 10 ? 1 : 0 })} ${units[unit] ?? 'GB'}`;
}

/** Initials for avatars: "Ada Lovelace" → "AL". */
export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : '';
  return (first + last).toUpperCase() || '?';
}
