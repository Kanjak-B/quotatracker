import type { Plan } from './types';

export type FieldError =
  | 'required'
  | 'invalidNumber'
  | 'negative'
  | 'endBeforeStart'
  | 'emptyPlan'
  | 'beforeStart'
  | 'afterEnd'
  | 'future';

/** Parses a user-typed MB amount: `20510`, `20 510`, `1367,33`. Null if not a number. */
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/[\s  ]/g, '').replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  return Number(cleaned);
}

function amountError(text: string): FieldError | null {
  if (text.trim() === '') return 'required';
  const value = parseAmount(text);
  if (value === null) return 'invalidNumber';
  if (value < 0) return 'negative';
  return null;
}

export type PlanInput = { start: number; end: number; lot1: string; lot2: string };
export type PlanErrors = Partial<Record<'end' | 'lot1' | 'lot2', FieldError>>;

export function validatePlan(
  input: PlanInput,
): { ok: true; plan: Plan } | { ok: false; errors: PlanErrors } {
  const errors: PlanErrors = {};
  if (input.end <= input.start) errors.end = 'endBeforeStart';
  const lot1Error = amountError(input.lot1);
  const lot2Error = amountError(input.lot2);
  if (lot1Error) errors.lot1 = lot1Error;
  if (lot2Error) errors.lot2 = lot2Error;
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const lot1Initial = parseAmount(input.lot1) ?? 0;
  const lot2Initial = parseAmount(input.lot2) ?? 0;
  if (lot1Initial + lot2Initial <= 0) return { ok: false, errors: { lot1: 'emptyPlan' } };
  return { ok: true, plan: { start: input.start, end: input.end, lot1Initial, lot2Initial } };
}

export type ReadingInput = { at: number; lot1: string; lot2: string };
export type ReadingErrors = Partial<Record<'at' | 'lot1' | 'lot2', FieldError>>;

/** A reading must lie within the plan and not in the future. */
export function readingTimeError(at: number, plan: Plan, now: number): FieldError | null {
  if (at < plan.start) return 'beforeStart';
  if (at > plan.end) return 'afterEnd';
  if (at > now) return 'future';
  return null;
}

/** Validates a manual reading against the plan; `now` bounds future timestamps. */
export function validateReading(
  input: ReadingInput,
  plan: Plan,
  now: number,
): { ok: true; lot1: number; lot2: number } | { ok: false; errors: ReadingErrors } {
  const errors: ReadingErrors = {};
  const timeError = readingTimeError(input.at, plan, now);
  if (timeError) errors.at = timeError;
  const lot1Error = amountError(input.lot1);
  const lot2Error = amountError(input.lot2);
  if (lot1Error) errors.lot1 = lot1Error;
  if (lot2Error) errors.lot2 = lot2Error;
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, lot1: parseAmount(input.lot1) ?? 0, lot2: parseAmount(input.lot2) ?? 0 };
}
