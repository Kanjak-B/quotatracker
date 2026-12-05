import Storage from 'expo-sqlite/kv-store';

import type { KeyValueStore } from './types';

/** On-device key-value store backed by SQLite. */
export const kvStore: KeyValueStore = Storage;
