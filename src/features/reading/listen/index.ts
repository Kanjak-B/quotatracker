import { createFakeSmsListener } from './fakeSmsListener';
import type { SmsListener } from './types';

/** Fake implementation for now; replaced by the native module in phase 3 (UI unchanged). */
export const smsListener: SmsListener = createFakeSmsListener();

export type { ReceivedSms, SmsListener, SmsPermission } from './types';
