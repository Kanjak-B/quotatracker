import { DAY_MS } from '../../../core/quota';
import type { StoredPlan } from '../../../storage/types';
import { buildForecastLines } from '../forecastLines';

const start = new Date(2026, 11, 4, 22, 0).getTime();
const plan: StoredPlan = {
  id: 'p',
  start,
  end: start + 30 * DAY_MS,
  lot1Initial: 20510,
  lot2Initial: 20510,
  readings: [
    {
      id: 'a',
      at: start + 0.5 * DAY_MS,
      lot1Remaining: 20400,
      lot2Remaining: 20510,
      source: 'sms',
    },
    { id: 'b', at: start + DAY_MS, lot1Remaining: 20188, lot2Remaining: 20510, source: 'manual' },
    {
      id: 'c',
      at: start + 2.5 * DAY_MS,
      lot1Remaining: 15000,
      lot2Remaining: 20510,
      source: 'sms',
    },
  ],
};

describe('buildForecastLines', () => {
  const lines = buildForecastLines(plan, start + 2.2 * DAY_MS);

  it('has one line per slice and highlights the current one', () => {
    expect(lines).toHaveLength(30);
    expect(lines.filter((l) => l.current).map((l) => l.index)).toEqual([3]);
    expect(lines[2].sliceStart).toBe(start + 2 * DAY_MS);
  });

  it('uses the latest reading within each slice (end included)', () => {
    expect(lines[0].actual).toEqual({ total: 40698, status: 'ahead' });
    expect(lines[1].actual).toBeNull();
    expect(lines[2].actual).toEqual({ total: 35510, status: 'behind' });
  });
});
