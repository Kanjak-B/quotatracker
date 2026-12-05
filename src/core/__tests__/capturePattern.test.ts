import { SMS_CAPTURE_PATTERN } from '../../config';

// Same regex as the one evaluated by the native receiver (Kotlin, case-insensitive).
const pattern = new RegExp(SMS_CAPTURE_PATTERN, 'i');

describe('SMS_CAPTURE_PATTERN', () => {
  it.each([
    'Vous avez : 532 MB MB Internet Music Spotify (mois) exp: 2027-01-03 21:36:24 , 20510 MB  Internet (bonus RDV)  exp: 2027-01-03 21:36:24 , 18360 MB Internet (mois)  exp: 2027-01-03 21:36:24 .',
    'Vous avez : 233 MB MB Internet Music Spotify (mois) exp: 2026-12-27 20:35:18 , 3556 MB  Internet (bonus RDV)  exp: 2026-12-27 20:35:18 .',
    '  vous avez : 100 mb Internet (mois) exp: 2027-01-03 21:36:24',
  ])('captures a quota SMS: %s', (sms) => {
    expect(pattern.test(sms)).toBe(true);
  });

  it.each([
    'Vous avez 1 nouveau message vocal.',
    'Vous avez reçu 500 FCFA.',
    'Bonjour, vous avez : 100 MB Internet (mois) exp: 2027-01-03 21:36:24',
  ])('ignores other SMS: %s', (sms) => {
    expect(pattern.test(sms)).toBe(false);
  });
});
