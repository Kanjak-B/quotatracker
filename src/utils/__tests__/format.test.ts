import {
  formatDateTime,
  formatDays,
  formatMb,
  formatNumber,
  formatRelative,
  formatShortDate,
} from '../format';

const NNBSP = ' ';

describe('formatNumber', () => {
  it('groups thousands and uses a decimal comma', () => {
    expect(formatNumber(20510)).toBe(`20${NNBSP}510`);
    expect(formatNumber(1367.3333, 2)).toBe(`1${NNBSP}367,33`);
    expect(formatNumber(1234567.5, 1)).toBe(`1${NNBSP}234${NNBSP}567,5`);
  });

  it('removes trailing zeros and handles signs', () => {
    expect(formatNumber(12, 2)).toBe('12');
    expect(formatNumber(0.8, 1)).toBe('0,8');
    expect(formatNumber(-600)).toBe('-600');
    expect(formatNumber(-0.01)).toBe('0');
  });
});

describe('unit formats', () => {
  it('formats MB and days', () => {
    expect(formatMb(41020.4)).toBe(`41${NNBSP}020 Mo`);
    expect(formatDays(0.76)).toBe('0,8 jour');
    expect(formatDays(1)).toBe('1 jour');
    expect(formatDays(2.5)).toBe('2,5 jours');
  });
});

describe('dates', () => {
  const ms = new Date(2026, 11, 4, 22, 5).getTime();

  it('formats in local time', () => {
    expect(formatDateTime(ms)).toBe('04/12/2026 22:05');
    expect(formatShortDate(ms)).toBe('4 déc.');
  });

  it('formats relative durations', () => {
    expect(formatRelative(ms, ms + 30 * 1000)).toBe('à l’instant');
    expect(formatRelative(ms, ms + 12 * 60 * 1000)).toBe('il y a 12 min');
    expect(formatRelative(ms, ms + 3 * 3600 * 1000)).toBe('il y a 3 h');
    expect(formatRelative(ms, ms + 50 * 3600 * 1000)).toBe('il y a 2 jours');
  });
});
