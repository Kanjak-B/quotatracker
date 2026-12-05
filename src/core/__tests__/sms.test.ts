import { parseQuotaSms } from '../sms';

const exp = (y: number, mo: number, d: number, h: number, mi: number, s: number) =>
  new Date(y, mo - 1, d, h, mi, s).getTime();
const janExp = exp(2027, 1, 3, 21, 36, 24);
const decExp = exp(2026, 12, 27, 20, 35, 18);

// Real operator SMS.
const real = [
  'Vous avez : 532 MB MB Internet Music Spotify (mois) exp: 2027-01-03 21:36:24 , 20510 MB  Internet (bonus RDV)  exp: 2027-01-03 21:36:24 , 18360 MB Internet (mois)  exp: 2027-01-03 21:36:24 .',
  'Vous avez : 542 MB MB Internet Music Spotify (mois) exp: 2027-01-03 21:36:24 , 20510 MB  Internet (bonus RDV)  exp: 2027-01-03 21:36:24 , 20238 MB Internet (mois)  exp: 2027-01-03 21:36:24 .',
  'Vous avez : 532 MB MB Internet Music Spotify (mois) exp: 2027-01-03 21:36:24 , 20510 MB  Internet (bonus RDV)  exp: 2027-01-03 21:36:24 , 18546 MB Internet (mois)  exp: 2027-01-03 21:36:24 .',
  'Vous avez : 243 MB MB Internet Music Spotify (mois) exp: 2026-12-27 20:35:18 , 4892 MB  Internet (bonus RDV)  exp: 2026-12-27 20:35:18 .',
  'Vous avez : 233 MB MB Internet Music Spotify (mois) exp: 2026-12-27 20:35:18 , 3556 MB  Internet (bonus RDV)  exp: 2026-12-27 20:35:18 .',
];

describe('parseQuotaSms', () => {
  it.each([
    [real[0], 18360, 20510, janExp],
    [real[1], 20238, 20510, janExp],
    [real[2], 18546, 20510, janExp],
    [real[3], 0, 4892, decExp],
    [real[4], 0, 3556, decExp],
  ])('parses real SMS %#', (text, lot1Remaining, lot2Remaining, expiration) => {
    expect(parseQuotaSms(text)).toEqual({
      ok: true,
      value: { lot1Remaining, lot2Remaining, expiration },
    });
  });

  it('treats a missing lot 2 segment as 0', () => {
    const text =
      'Vous avez : 532 MB MB Internet Music Spotify (mois) exp: 2027-01-03 21:36:24 , 1200 MB Internet (mois)  exp: 2027-01-03 21:36:24 .';
    expect(parseQuotaSms(text)).toEqual({
      ok: true,
      value: { lot1Remaining: 1200, lot2Remaining: 0, expiration: janExp },
    });
  });

  it('does not depend on segment order', () => {
    const text =
      'Vous avez : 18360 MB Internet (mois) exp: 2027-01-03 21:36:24 , 20510 MB Internet (bonus RDV) exp: 2027-01-03 21:36:24 , 532 MB MB Internet Music Spotify (mois) exp: 2027-01-03 21:36:24 .';
    expect(parseQuotaSms(text)).toMatchObject({
      ok: true,
      value: { lot1Remaining: 18360, lot2Remaining: 20510 },
    });
  });

  it('tolerates multiple spaces and case changes', () => {
    const text =
      'Vous avez :   100   MB    internet   (MOIS)    exp:   2027-01-03 21:36:24 ,  200 mb  Internet  (bonus  RDV)  exp: 2027-01-03 21:36:24';
    expect(parseQuotaSms(text)).toMatchObject({
      ok: true,
      value: { lot1Remaining: 100, lot2Remaining: 200, expiration: janExp },
    });
  });

  it('accepts decimals with a comma or a dot', () => {
    const text =
      'Vous avez : 1234,5 MB Internet (mois) exp: 2027-01-03 21:36:24 , 20.25 MB Internet (bonus RDV) exp: 2027-01-03 21:36:24 .';
    expect(parseQuotaSms(text)).toMatchObject({
      ok: true,
      value: { lot1Remaining: 1234.5, lot2Remaining: 20.25 },
    });
  });

  it('never matches the Spotify lot as lot 1', () => {
    const text = 'Vous avez : 532 MB MB Internet Music Spotify (mois) exp: 2027-01-03 21:36:24 .';
    expect(parseQuotaSms(text)).toEqual({ ok: false, error: 'unrecognizedFormat' });
  });

  it('rejects unrelated text', () => {
    expect(parseQuotaSms('Bonjour, votre colis arrive demain.')).toEqual({
      ok: false,
      error: 'notQuotaSms',
    });
    expect(parseQuotaSms('')).toEqual({ ok: false, error: 'notQuotaSms' });
  });

  it('reports an unrecognized format when a quota SMS has no known lot', () => {
    expect(parseQuotaSms('Vous avez : un nouveau message.')).toEqual({
      ok: false,
      error: 'unrecognizedFormat',
    });
  });

  it('uses the configured labels', () => {
    const text =
      'Vous avez : 300 MB Data (mois) exp: 2027-01-03 21:36:24 , 18360 MB Internet (mois) exp: 2027-01-03 21:36:24 .';
    expect(parseQuotaSms(text, { lot1: 'Data (mois)', lot2: 'Bonus' })).toMatchObject({
      ok: true,
      value: { lot1Remaining: 300, lot2Remaining: 0 },
    });
  });
});
