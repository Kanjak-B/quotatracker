export type ReceivedSms = { body: string; receivedAt: number };

/** `blocked`: denied permanently, the user must enable it in Android settings. */
export type SmsPermission = 'granted' | 'denied' | 'blocked';

/** SMS reception during a listening window. Implemented natively in phase 3. */
export type SmsListener = {
  requestPermission(): Promise<SmsPermission>;
  /** Starts a window; only SMS matching `pattern` (regex, case-insensitive) are captured, one per window. */
  startListening(durationMs: number, pattern: string): Promise<void>;
  stopListening(): Promise<void>;
  /** SMS captured while the app was in the background (cleared once read). */
  getPendingSms(): Promise<ReceivedSms | null>;
  /** Subscribes to SMS captured while the app is in the foreground; returns an unsubscribe. */
  onSmsReceived(callback: (sms: ReceivedSms) => void): () => void;
};
