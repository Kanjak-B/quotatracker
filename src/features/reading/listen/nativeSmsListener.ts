import type { SmsListenerNativeModule } from '../../../../modules/sms-listener';
import type { SmsListener } from './types';

/** Adapts the native `sms-listener` module to the SmsListener interface used by the UI. */
export function createNativeSmsListener(native: SmsListenerNativeModule): SmsListener {
  return {
    requestPermission: () => native.requestPermission(),
    startListening: async (durationMs, pattern) => native.startListening(durationMs, pattern),
    stopListening: async () => native.stopListening(),
    getPendingSms: async () => native.getPendingSms(),
    onSmsReceived: (callback) => {
      const subscription = native.addListener('onSmsReceived', callback);
      return () => subscription.remove();
    },
  };
}
