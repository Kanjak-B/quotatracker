import type { ChartPoint } from '../../components';
import {
  dailyCap,
  daysLeft,
  gap,
  projectedEnd,
  status,
  theoreticalRemaining,
} from '../../core/quota';
import type { Gap, LotAmounts, Projection, QuotaStatus } from '../../core/types';
import type { StoredPlan, StoredReading } from '../../storage/types';

export type HomeSummary = {
  phase: 'notStarted' | 'running' | 'ended';
  initialTotal: number;
  cap: number;
  daysLeft: number;
  /** Theoretical remaining now. */
  theoretical: LotAmounts;
  latest: StoredReading | null;
  /** Actual remaining from the latest reading. */
  actual: LotAmounts | null;
  gap: Gap | null;
  status: QuotaStatus | null;
  projection: Projection | null;
  chart: { theoretical: ChartPoint[]; actual: ChartPoint[] };
};

/** Everything the home screen displays, derived from the plan and its readings at `now`. */
export function buildHomeSummary(plan: StoredPlan, now: number): HomeSummary {
  const initialTotal = plan.lot1Initial + plan.lot2Initial;
  const latest = plan.readings[plan.readings.length - 1] ?? null;
  const actual = latest
    ? {
        lot1: latest.lot1Remaining,
        lot2: latest.lot2Remaining,
        total: latest.lot1Remaining + latest.lot2Remaining,
      }
    : null;
  const latestGap = latest ? gap(plan, latest) : null;

  return {
    phase: now < plan.start ? 'notStarted' : now >= plan.end ? 'ended' : 'running',
    initialTotal,
    cap: dailyCap(plan),
    daysLeft: daysLeft(plan, now),
    theoretical: theoreticalRemaining(plan, now),
    latest,
    actual,
    gap: latestGap,
    status: latestGap ? status(latestGap) : null,
    projection: projectedEnd(plan, plan.readings),
    chart: {
      theoretical: [
        { x: plan.start, y: initialTotal },
        { x: plan.end, y: 0 },
      ],
      // The period starts with the full quota.
      actual: [
        { x: plan.start, y: initialTotal },
        ...plan.readings.map((r) => ({ x: r.at, y: r.lot1Remaining + r.lot2Remaining })),
      ],
    },
  };
}
