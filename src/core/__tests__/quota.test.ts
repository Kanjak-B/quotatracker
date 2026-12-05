import {
  DAY_MS,
  currentSliceStart,
  dailyCap,
  dailyForecast,
  daysLeft,
  elapsedDays,
  gap,
  projectedEnd,
  status,
  theoreticalRemaining,
  todayBudgetUsed,
} from '../quota';
import type { Plan, Reading } from '../types';

// Reference example: 04/12/2026 22:00 → 03/01/2027 22:00, 2 × 20 510 MB.
const start = new Date(2026, 11, 4, 22, 0, 0).getTime();
const plan: Plan = { start, end: start + 30 * DAY_MS, lot1Initial: 20510, lot2Initial: 20510 };
const at = (days: number) => start + days * DAY_MS;
const reading = (days: number, lot1: number, lot2: number): Reading => ({
  at: at(days),
  lot1Remaining: lot1,
  lot2Remaining: lot2,
  source: 'manual',
});

describe('dailyCap', () => {
  it('is total ÷ duration', () => {
    expect(dailyCap(plan)).toBeCloseTo(1367.33, 2);
  });

  it('handles a duration other than 30 days', () => {
    expect(dailyCap({ ...plan, end: start + 10 * DAY_MS })).toBeCloseTo(4102, 6);
    expect(dailyCap({ ...plan, end: start + 1.5 * DAY_MS })).toBeCloseTo(41020 / 1.5, 6);
  });

  it('is 0 for an empty or inverted period', () => {
    expect(dailyCap({ ...plan, end: start })).toBe(0);
    expect(dailyCap({ ...plan, end: start - DAY_MS })).toBe(0);
  });
});

describe('elapsedDays / daysLeft', () => {
  it('is clamped to [0, duration]', () => {
    expect(elapsedDays(plan, at(-2))).toBe(0);
    expect(elapsedDays(plan, at(2.5))).toBeCloseTo(2.5);
    expect(elapsedDays(plan, at(40))).toBe(30);
    expect(daysLeft(plan, at(2.5))).toBeCloseTo(27.5);
    expect(daysLeft(plan, at(40))).toBe(0);
  });
});

describe('theoreticalRemaining', () => {
  it('is the full quota before the start', () => {
    expect(theoreticalRemaining(plan, at(-1))).toEqual({ lot1: 20510, lot2: 20510, total: 41020 });
  });

  it('consumes lot 1 first', () => {
    const r = theoreticalRemaining(plan, at(1));
    expect(r.lot1).toBeCloseTo(19142.67, 2);
    expect(r.lot2).toBe(20510);
  });

  it('empties lot 1 after 15 days, then lot 2 starts decreasing', () => {
    const day15 = theoreticalRemaining(plan, at(15));
    expect(day15.lot1).toBeCloseTo(0, 6);
    expect(day15.lot2).toBeCloseTo(20510, 6);
    const day16 = theoreticalRemaining(plan, at(16));
    expect(day16.lot1).toBe(0);
    expect(day16.lot2).toBeCloseTo(19142.67, 2);
  });

  it('is 0 at and after the end', () => {
    expect(theoreticalRemaining(plan, plan.end)).toEqual({ lot1: 0, lot2: 0, total: 0 });
    expect(theoreticalRemaining(plan, at(45))).toEqual({ lot1: 0, lot2: 0, total: 0 });
  });

  it('handles empty lots', () => {
    const lot1Only: Plan = { ...plan, lot2Initial: 0 };
    expect(theoreticalRemaining(lot1Only, at(15)).lot1).toBeCloseTo(10255, 6);
    expect(theoreticalRemaining(lot1Only, at(15)).lot2).toBe(0);
    const lot2Only: Plan = { ...plan, lot1Initial: 0 };
    expect(theoreticalRemaining(lot2Only, at(15))).toEqual({
      lot1: 0,
      lot2: expect.closeTo(10255, 6),
      total: expect.closeTo(10255, 6),
    });
    const empty: Plan = { ...plan, lot1Initial: 0, lot2Initial: 0 };
    expect(theoreticalRemaining(empty, at(3)).total).toBe(0);
  });
});

describe('gap / status', () => {
  it('reference reading (20 188 / 20 510 after one day) is ahead', () => {
    const g = gap(plan, reading(1, 20188, 20510));
    expect(g.mb).toBeCloseTo(1045.33, 2);
    expect(g.days).toBeCloseTo(0.7645, 3);
    expect(status(g)).toBe('ahead');
  });

  it('is behind when consuming too fast', () => {
    const g = gap(plan, reading(1, 18000, 20510));
    expect(g.mb).toBeCloseTo(-1142.67, 2);
    expect(status(g)).toBe('behind');
  });

  it('is on track within the tolerance', () => {
    expect(status({ mb: 100, days: 0.1 })).toBe('onTrack');
    expect(status({ mb: -100, days: -0.25 })).toBe('onTrack');
    expect(status({ mb: 100, days: 0.1 }, 0.05)).toBe('ahead');
  });

  it('is 0 days when the cap is 0', () => {
    const empty: Plan = { ...plan, lot1Initial: 0, lot2Initial: 0 };
    expect(gap(empty, reading(1, 0, 0))).toEqual({ mb: 0, days: 0 });
  });
});

describe('dailyForecast', () => {
  it('has one row per 24 h slice, ending at the plan end with 0 left', () => {
    const rows = dailyForecast(plan);
    expect(rows).toHaveLength(30);
    expect(rows[0]).toMatchObject({ index: 1, at: at(1), lot2: 20510 });
    expect(rows[0].consumption).toBeCloseTo(1367.33, 2);
    expect(rows[0].lot1).toBeCloseTo(19142.67, 2);
    expect(rows[14].lot1).toBeCloseTo(0, 6);
    expect(rows[15].lot2).toBeCloseTo(19142.67, 2);
    expect(rows[29]).toMatchObject({ at: plan.end, lot1: 0, lot2: 0 });
  });

  it('ends with a partial slice for a fractional duration', () => {
    const rows = dailyForecast({ ...plan, end: start + 2.5 * DAY_MS });
    expect(rows).toHaveLength(3);
    expect(rows[2].at).toBe(start + 2.5 * DAY_MS);
    expect(rows[2].consumption).toBeCloseTo(rows[0].consumption / 2, 6);
  });

  it('is empty for an invalid period', () => {
    expect(dailyForecast({ ...plan, end: start })).toEqual([]);
  });
});

describe('todayBudgetUsed', () => {
  it('measures consumption since the last reading before the current slice', () => {
    const readings = [reading(1, 20188, 20510), reading(1.5, 19688, 20510)];
    expect(currentSliceStart(plan, at(1.6))).toBe(at(1));
    expect(todayBudgetUsed(plan, readings, at(1.6))).toBe(500);
  });

  it('uses the initial amounts as baseline in the first slice', () => {
    expect(todayBudgetUsed(plan, [reading(0.5, 20188, 20510)], at(0.6))).toBe(322);
  });

  it('is 0 without a reading in the current slice', () => {
    expect(todayBudgetUsed(plan, [reading(0.5, 20188, 20510)], at(1.2))).toBe(0);
    expect(todayBudgetUsed(plan, [], at(1.2))).toBe(0);
  });
});

describe('projectedEnd', () => {
  it('is null without readings after the start', () => {
    expect(projectedEnd(plan, [])).toBeNull();
    expect(projectedEnd(plan, [reading(-1, 20510, 20510)])).toBeNull();
  });

  it('projects the remainder at the end when ahead', () => {
    const p = projectedEnd(plan, [reading(1, 20188, 20510)]);
    expect(p?.ratePerDay).toBeCloseTo(322, 6);
    expect(p?.remainingAtEnd).toBeCloseTo(40698 - 322 * 29, 6);
    expect(p?.runsOutBeforeEnd).toBe(false);
  });

  it('projects the exhaustion date when behind', () => {
    const p = projectedEnd(plan, [reading(1, 17510, 20510)]);
    expect(p?.ratePerDay).toBeCloseTo(3000, 6);
    expect(p?.exhaustionAt).toBeCloseTo(at(1 + 38020 / 3000), 0);
    expect(p?.remainingAtEnd).toBe(0);
    expect(p?.runsOutBeforeEnd).toBe(true);
  });

  it('uses the latest reading regardless of input order', () => {
    const p = projectedEnd(plan, [reading(2, 17510, 20510), reading(1, 20188, 20510)]);
    expect(p?.ratePerDay).toBeCloseTo(1500, 6);
  });

  it('handles no consumption', () => {
    expect(projectedEnd(plan, [reading(1, 20510, 20510)])).toEqual({
      ratePerDay: 0,
      exhaustionAt: null,
      remainingAtEnd: 41020,
      runsOutBeforeEnd: false,
    });
  });
});
