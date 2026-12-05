import { dailyForecast, gap, status } from '../../core/quota';
import type { ForecastRow, QuotaStatus } from '../../core/types';
import type { StoredPlan } from '../../storage/types';

export type ForecastLine = ForecastRow & {
  sliceStart: number;
  current: boolean;
  /** Latest reading within the slice, if any. */
  actual: { total: number; status: QuotaStatus } | null;
};

/** Forecast rows enriched with the current slice and the actual readings. */
export function buildForecastLines(plan: StoredPlan, now: number): ForecastLine[] {
  let sliceStart = plan.start;
  return dailyForecast(plan).map((row) => {
    const first = row.index === 1;
    const inSlice = (at: number) => (first ? at >= sliceStart : at > sliceStart) && at <= row.at;
    const last = plan.readings.filter((r) => inSlice(r.at)).pop();
    const line: ForecastLine = {
      ...row,
      sliceStart,
      current: inSlice(now),
      actual: last
        ? { total: last.lot1Remaining + last.lot2Remaining, status: status(gap(plan, last)) }
        : null,
    };
    sliceStart = row.at;
    return line;
  });
}
