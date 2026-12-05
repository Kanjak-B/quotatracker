import { SMS_LOT_LABELS, SMS_PREFIX } from '../config';

export type SmsLabels = { lot1: string; lot2: string };

export type ParsedSms = {
  lot1Remaining: number;
  lot2Remaining: number;
  /** Plan end announced by the operator (local time, epoch ms), null if unreadable. */
  expiration: number | null;
};

/**
 * - notQuotaSms: the text does not look like a quota SMS at all.
 * - unrecognizedFormat: it starts like a quota SMS but no tracked lot was found.
 */
export type SmsParseError = 'notQuotaSms' | 'unrecognizedFormat';

export type SmsParseResult = { ok: true; value: ParsedSms } | { ok: false; error: SmsParseError };

// `<amount> MB [MB] <label> exp: <YYYY-MM-DD HH:MM:SS>` (the operator sometimes doubles "MB").
const SEGMENT =
  /(\d+(?:[.,]\d+)?)\s*MB\s+(?:MB\s+)?(.+?)\s+exp:\s*(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})/gi;

const normalize = (text: string) => text.trim().replace(/\s+/g, ' ').toLowerCase();

function localTime(parts: string[]): number | null {
  const [year, month, day, hours, minutes, seconds] = parts.map(Number);
  const date = new Date(year, month - 1, day, hours, minutes, seconds);
  return Number.isNaN(date.getTime()) ? null : date.getTime();
}

/** Extracts the remaining MB of both lots. A missing lot segment means that lot is at 0. */
export function parseQuotaSms(
  text: string,
  labels: SmsLabels = SMS_LOT_LABELS,
  prefix: string = SMS_PREFIX,
): SmsParseResult {
  const lot1Label = normalize(labels.lot1);
  const lot2Label = normalize(labels.lot2);
  let lot1: number | null = null;
  let lot2: number | null = null;
  let expiration: number | null = null;

  for (const match of text.matchAll(SEGMENT)) {
    const label = normalize(match[2]);
    const amount = Number(match[1].replace(',', '.'));
    if (label === lot1Label && lot1 === null) lot1 = amount;
    else if (label === lot2Label && lot2 === null) lot2 = amount;
    else continue;
    expiration ??= localTime(match.slice(3, 9));
  }

  if (lot1 === null && lot2 === null) {
    const looksLikeQuota = normalize(text).startsWith(normalize(prefix));
    return { ok: false, error: looksLikeQuota ? 'unrecognizedFormat' : 'notQuotaSms' };
  }
  return { ok: true, value: { lot1Remaining: lot1 ?? 0, lot2Remaining: lot2 ?? 0, expiration } };
}
