import { parseAmount, validatePlan, validateReading } from '../input';
import type { Plan } from '../types';

const DAY = 24 * 60 * 60 * 1000;

describe('parseAmount', () => {
  it.each([
    ['20510', 20510],
    ['20 510', 20510],
    ['20 510', 20510],
    ['1367,33', 1367.33],
    [' 12.5 ', 12.5],
    ['-3', -3],
  ])('parses %p', (text, expected) => {
    expect(parseAmount(text)).toBe(expected);
  });

  it.each(['', 'abc', '12a', '1,2,3', '.5'])('rejects %p', (text) => {
    expect(parseAmount(text)).toBeNull();
  });
});

describe('validatePlan', () => {
  const base = { start: 0, end: 30 * DAY, lot1: '20510', lot2: '20510' };

  it('returns the plan when valid', () => {
    expect(validatePlan(base)).toEqual({
      ok: true,
      plan: { start: 0, end: 30 * DAY, lot1Initial: 20510, lot2Initial: 20510 },
    });
  });

  it('reports each invalid field', () => {
    expect(validatePlan({ start: DAY, end: DAY, lot1: '', lot2: 'x' })).toEqual({
      ok: false,
      errors: { end: 'endBeforeStart', lot1: 'required', lot2: 'invalidNumber' },
    });
    expect(validatePlan({ ...base, lot2: '-1' })).toEqual({
      ok: false,
      errors: { lot2: 'negative' },
    });
  });

  it('allows one empty lot but not an empty plan', () => {
    expect(validatePlan({ ...base, lot2: '0' }).ok).toBe(true);
    expect(validatePlan({ ...base, lot1: '0', lot2: '0' })).toEqual({
      ok: false,
      errors: { lot1: 'emptyPlan' },
    });
  });
});

describe('validateReading', () => {
  const plan: Plan = { start: DAY, end: 31 * DAY, lot1Initial: 20510, lot2Initial: 20510 };
  const now = 3 * DAY;

  it('returns the parsed amounts when valid', () => {
    expect(validateReading({ at: 2 * DAY, lot1: '20 188', lot2: '20510' }, plan, now)).toEqual({
      ok: true,
      lot1: 20188,
      lot2: 20510,
    });
  });

  it('rejects a reading before the plan start or in the future', () => {
    expect(validateReading({ at: 0, lot1: '1', lot2: '1' }, plan, now)).toEqual({
      ok: false,
      errors: { at: 'beforeStart' },
    });
    expect(validateReading({ at: 4 * DAY, lot1: '1', lot2: '1' }, plan, now)).toEqual({
      ok: false,
      errors: { at: 'future' },
    });
    expect(validateReading({ at: 32 * DAY, lot1: '1', lot2: '1' }, plan, 40 * DAY)).toEqual({
      ok: false,
      errors: { at: 'afterEnd' },
    });
  });

  it('rejects invalid amounts', () => {
    expect(validateReading({ at: 2 * DAY, lot1: 'abc', lot2: '' }, plan, now)).toEqual({
      ok: false,
      errors: { lot1: 'invalidNumber', lot2: 'required' },
    });
  });
});
