import { NativeModule, requireOptionalNativeModule } from 'expo';

export type NativeSms = { body: string; receivedAt: number };
export type NativePermission = 'granted' | 'denied' | 'blocked';

type Events = {
  onSmsReceived: (sms: NativeSms) => void;
};

export declare class SmsListenerNativeModule extends NativeModule<Events> {
  requestPermission(): Promise<NativePermission>;
  startListening(durationMs: number, prefix: string): void;
  stopListening(): void;
  getPendingSms(): NativeSms | null;
}

/** Null when the native module is not in the binary (Expo Go, web, tests). */
export default requireOptionalNativeModule<SmsListenerNativeModule>('SmsListener');
