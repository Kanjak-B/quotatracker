import { DAY_MS } from '../../../core/quota';
import type { StoredPlan } from '../../../storage/types';
import { buildHomeSummary } from '../homeSummary';

const start = new Date(2026, 11, 4, 22, 0).getTime();
const plan: StoredPlan = {
  id: 'p',
  start,
  end: start + 30 * DAY_MS,
  lot1Initial: 20510,
  lot2Initial: 20510,
  readings: [],
};
const withReading: StoredPlan = {
  ...plan,
  readings: [
    { id: 'r', at: start + DAY_MS, lot1Remaining: 20188, lot2Remaining: 20510, source: 'manual' },
  ],
};

describe('buildHomeSummary', () => {
  it('shows the theoretical state without readings', () => {
    const summary = buildHomeSummary(plan, start + DAY_MS);
    expect(summary).toMatchObject({
      phase: 'running',
      initialTotal: 41020,
      latest: null,
      actual: null,
      gap: null,
      status: null,
      projection: null,
    });
    expect(summary.theoretical.lot1).toBeCloseTo(19142.67, 2);
    expect(summary.daysLeft).toBeCloseTo(29);
  });

  it('reports the reference reading as ahead', () => {
    const summary = buildHomeSummary(withReading, start + 1.5 * DAY_MS);
    expect(summary.status).toBe('ahead');
    expect(summary.gap?.mb).toBeCloseTo(1045.33, 2);
    expect(summary.actual).toEqual({ lot1: 20188, lot2: 20510, total: 40698 });
    expect(summary.projection?.runsOutBeforeEnd).toBe(false);
    expect(summary.chart.actual).toEqual([
      { x: start, y: 41020 },
      { x: start + DAY_MS, y: 40698 },
    ]);
  });

  it('detects periods not started and ended', () => {
    expect(buildHomeSummary(plan, start - 1).phase).toBe('notStarted');
    expect(buildHomeSummary(plan, plan.end).phase).toBe('ended');
    expect(buildHomeSummary(plan, plan.end).daysLeft).toBe(0);
  });
});
