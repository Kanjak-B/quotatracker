import { LOCALE } from '../config';

const formatters = new Map<number, Intl.NumberFormat>();

/** Formats a number the French way (`20 510`, `1 367,33`). */
export function formatNumber(value: number, maxDecimals = 0): string {
  let formatter = formatters.get(maxDecimals);
  if (!formatter) {
    formatter = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: maxDecimals });
    formatters.set(maxDecimals, formatter);
  }
  return formatter.format(value);
}
