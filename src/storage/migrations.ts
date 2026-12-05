import { SMS_LOT_LABELS } from '../config';
import type { StoredData } from './types';

export const SCHEMA_VERSION = 2;

type Document = { schemaVersion: number } & Record<string, unknown>;

/** `migrations[n]` upgrades a document from version n to n + 1. */
export type Migrations = Record<number, (doc: Document) => Document>;

const MIGRATIONS: Migrations = {
  // v2: theme preference (follows the system by default).
  1: (doc) => ({
    ...doc,
    settings: { ...(doc.settings as Record<string, unknown>), themeMode: 'system' },
  }),
};

export function emptyData(): StoredData {
  return {
    schemaVersion: SCHEMA_VERSION,
    currentPlan: null,
    history: [],
    settings: { smsLabels: { ...SMS_LOT_LABELS }, themeMode: 'system' },
  };
}

/** Brings a stored document up to `target`. Throws rather than dropping unknown data. */
export function migrate(
  raw: unknown,
  migrations: Migrations = MIGRATIONS,
  target: number = SCHEMA_VERSION,
): StoredData {
  if (raw === null || raw === undefined) return emptyData();
  const version = (raw as Partial<Document>).schemaVersion;
  if (typeof version !== 'number') throw new Error('Invalid stored data: missing schemaVersion');
  if (version > target) throw new Error(`Stored data version ${version} is newer than ${target}`);

  let doc = raw as Document;
  while (doc.schemaVersion < target) {
    const step = migrations[doc.schemaVersion];
    if (!step) throw new Error(`No migration from version ${doc.schemaVersion}`);
    doc = { ...step(doc), schemaVersion: doc.schemaVersion + 1 };
  }
  return doc as unknown as StoredData;
}
