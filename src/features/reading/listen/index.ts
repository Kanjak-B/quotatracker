import SmsListenerModule from '../../../../modules/sms-listener';
import { createFakeSmsListener } from './fakeSmsListener';
import { createNativeSmsListener } from './nativeSmsListener';
import type { SmsListener } from './types';

/**
 * Native module in the app build (APK / development build). The fake is only used where the
 * native module does not exist (Expo Go), to keep the UI testable there.
 */
export const smsListener: SmsListener = SmsListenerModule
  ? createNativeSmsListener(SmsListenerModule)
  : createFakeSmsListener();

export type { ReceivedSms, SmsListener, SmsPermission } from './types';
