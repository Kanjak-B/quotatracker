import { STATUS_TOLERANCE_DAYS } from '../config';
import type { ForecastRow, Gap, LotAmounts, Plan, Projection, QuotaStatus, Reading } from './types';

export const DAY_MS = 24 * 60 * 60 * 1000;

const initialTotal = (plan: Plan) => plan.lot1Initial + plan.lot2Initial;
const readingTotal = (reading: Reading) => reading.lot1Remaining + reading.lot2Remaining;

export function durationDays(plan: Plan): number {
  return (plan.end - plan.start) / DAY_MS;
}

/** Fixed daily cap for the whole plan: total ÷ duration. */
export function dailyCap(plan: Plan): number {
  const duration = durationDays(plan);
  return duration > 0 ? initialTotal(plan) / duration : 0;
}

/** Days elapsed since the plan start, clamped to [0, duration]. */
export function elapsedDays(plan: Plan, at: number): number {
  const duration = Math.max(0, durationDays(plan));
  return Math.min(duration, Math.max(0, (at - plan.start) / DAY_MS));
}

export function daysLeft(plan: Plan, at: number): number {
  return Math.max(0, durationDays(plan)) - elapsedDays(plan, at);
}

/** Remaining amounts if the daily cap had been followed exactly (lot 1 is consumed first). */
export function theoreticalRemaining(plan: Plan, at: number): LotAmounts {
  if (at >= plan.end) return { lot1: 0, lot2: 0, total: 0 };
  const consumed = dailyCap(plan) * elapsedDays(plan, at);
  const lot1 = Math.max(0, plan.lot1Initial - consumed);
  const lot2 = Math.max(0, plan.lot2Initial - Math.max(0, consumed - plan.lot1Initial));
  return { lot1, lot2, total: lot1 + lot2 };
}

export function gap(plan: Plan, reading: Reading): Gap {
  const mb = readingTotal(reading) - theoreticalRemaining(plan, reading.at).total;
  const cap = dailyCap(plan);
  return { mb, days: cap > 0 ? mb / cap : 0 };
}

export function status(value: Gap, toleranceDays: number = STATUS_TOLERANCE_DAYS): QuotaStatus {
  if (value.days > toleranceDays) return 'ahead';
  if (value.days < -toleranceDays) return 'behind';
  return 'onTrack';
}

/** One row per end of 24 h slice; the last row is the plan end (possibly a partial slice). */
export function dailyForecast(plan: Plan): ForecastRow[] {
  const duration = durationDays(plan);
  if (duration <= 0) return [];
  const cap = dailyCap(plan);
  const count = Math.ceil(duration - 1e-9);
  const rows: ForecastRow[] = [];
  let previous = plan.start;
  for (let index = 1; index <= count; index++) {
    const at = Math.min(plan.start + index * DAY_MS, plan.end);
    const { lot1, lot2 } = theoreticalRemaining(plan, at);
    rows.push({ index, at, consumption: (cap * (at - previous)) / DAY_MS, lot1, lot2 });
    previous = at;
  }
  return rows;
}

/** Start of the 24 h slice containing `at`. */
export function currentSliceStart(plan: Plan, at: number): number {
  return plan.start + Math.floor(elapsedDays(plan, at)) * DAY_MS;
}

const sortByDate = (readings: Reading[]) => [...readings].sort((a, b) => a.at - b.at);

/**
 * MB consumed during the current 24 h slice, from the available readings.
 * Approximate: the baseline is the last reading at or before the slice start (or the plan's
 * initial amounts), so consumption between that reading and the slice start is included.
 * Returns 0 when no reading falls inside the current slice.
 */
export function todayBudgetUsed(plan: Plan, readings: Reading[], at: number): number {
  const sliceStart = currentSliceStart(plan, at);
  const sorted = sortByDate(readings).filter((r) => r.at >= plan.start && r.at <= at);
  const before = sorted.filter((r) => r.at <= sliceStart);
  const baseline = before.length > 0 ? readingTotal(before[before.length - 1]) : initialTotal(plan);
  const latest = sorted[sorted.length - 1];
  if (!latest || latest.at <= sliceStart) return 0;
  return Math.max(0, baseline - readingTotal(latest));
}

/** Projects the quota exhaustion from the average rate observed up to the latest reading. */
export function projectedEnd(plan: Plan, readings: Reading[]): Projection | null {
  const sorted = sortByDate(readings).filter((r) => r.at > plan.start);
  const latest = sorted[sorted.length - 1];
  if (!latest) return null;
  const remaining = readingTotal(latest);
  const consumed = initialTotal(plan) - remaining;
  if (consumed <= 0) {
    return {
      ratePerDay: 0,
      exhaustionAt: null,
      remainingAtEnd: remaining,
      runsOutBeforeEnd: false,
    };
  }
  const ratePerMs = consumed / (latest.at - plan.start);
  const exhaustionAt = latest.at + remaining / ratePerMs;
  const remainingAtEnd = Math.max(0, remaining - ratePerMs * Math.max(0, plan.end - latest.at));
  return {
    ratePerDay: ratePerMs * DAY_MS,
    exhaustionAt,
    remainingAtEnd,
    runsOutBeforeEnd: exhaustionAt < plan.end,
  };
}
