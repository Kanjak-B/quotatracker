import type { ReceivedSms, SmsListener } from './types';

// Development stand-in until the native module (phase 3): emits a sample operator SMS.
const FAKE_DELAY_MS = 3000;
const FAKE_SMS =
  'Vous avez : 532 MB MB Internet Music Spotify (mois) exp: 2027-01-03 21:36:24 , 20510 MB  Internet (bonus RDV)  exp: 2027-01-03 21:36:24 , 18360 MB Internet (mois)  exp: 2027-01-03 21:36:24 .';

export function createFakeSmsListener(): SmsListener {
  const callbacks = new Set<(sms: ReceivedSms) => void>();
  let timer: ReturnType<typeof setTimeout> | null = null;

  const clear = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };

  return {
    requestPermission: async () => 'granted',
    startListening: async (durationMs) => {
      clear();
      if (durationMs < FAKE_DELAY_MS) return;
      timer = setTimeout(() => {
        timer = null;
        const sms = { body: FAKE_SMS, receivedAt: Date.now() };
        callbacks.forEach((callback) => callback(sms));
      }, FAKE_DELAY_MS);
    },
    stopListening: async () => clear(),
    getPendingSms: async () => null,
    onSmsReceived: (callback) => {
      callbacks.add(callback);
      return () => callbacks.delete(callback);
    },
  };
}
