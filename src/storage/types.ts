import type { SmsLabels } from '../core/sms';
import type { Plan, Reading } from '../core/types';
import type { ThemeMode } from '../theme/tokens';

/** Minimal async key-value store (AsyncStorage-compatible). */
export type KeyValueStore = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

export type StoredReading = Reading & { id: string };

export type StoredPlan = Plan & {
  id: string;
  /** Sorted by date, oldest first. */
  readings: StoredReading[];
};

export type Settings = {
  smsLabels: SmsLabels;
  themeMode: ThemeMode;
};

export type StoredData = {
  schemaVersion: number;
  currentPlan: StoredPlan | null;
  /** Archived plans, most recent first. */
  history: StoredPlan[];
  settings: Settings;
};
