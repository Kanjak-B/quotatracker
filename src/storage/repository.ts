import type { Plan, Reading } from '../core/types';
import { migrate } from './migrations';
import type { KeyValueStore, Settings, StoredData, StoredPlan } from './types';

export const STORAGE_KEY = 'quotatracker:data';

export type QuotaRepository = {
  load(): Promise<StoredData>;
  /** Archives the current plan (with its readings) and starts a new one. */
  startPlan(plan: Plan): Promise<StoredData>;
  deleteArchivedPlan(id: string): Promise<StoredData>;
  /** Changes the end of the current plan (e.g. from an SMS expiration date). */
  updateCurrentPlanEnd(end: number): Promise<StoredData>;
  /** Adds a reading to the current plan. Throws if there is no current plan. */
  addReading(reading: Reading): Promise<StoredData>;
  deleteReading(id: string): Promise<StoredData>;
  updateSettings(patch: Partial<Settings>): Promise<StoredData>;
};

const defaultId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function createQuotaRepository(
  store: KeyValueStore,
  newId: () => string = defaultId,
): QuotaRepository {
  // Writes are serialized so concurrent updates never overwrite each other.
  let queue: Promise<unknown> = Promise.resolve();

  async function read(): Promise<StoredData> {
    const raw = await store.getItem(STORAGE_KEY);
    return migrate(raw === null ? null : JSON.parse(raw));
  }

  function update(change: (data: StoredData) => StoredData): Promise<StoredData> {
    const run = queue.then(async () => {
      const next = change(await read());
      await store.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    queue = run.catch(() => undefined);
    return run;
  }

  const withCurrentPlan = (data: StoredData, change: (plan: StoredPlan) => StoredPlan) => {
    if (!data.currentPlan) throw new Error('No current plan');
    return { ...data, currentPlan: change(data.currentPlan) };
  };

  return {
    load: () => queue.then(read),

    startPlan: (plan) =>
      update((data) => ({
        ...data,
        currentPlan: { ...plan, id: newId(), readings: [] },
        history: data.currentPlan ? [data.currentPlan, ...data.history] : data.history,
      })),

    deleteArchivedPlan: (id) =>
      update((data) => ({ ...data, history: data.history.filter((p) => p.id !== id) })),

    updateCurrentPlanEnd: (end) =>
      update((data) => withCurrentPlan(data, (plan) => ({ ...plan, end }))),

    addReading: (reading) =>
      update((data) =>
        withCurrentPlan(data, (plan) => ({
          ...plan,
          readings: [...plan.readings, { ...reading, id: newId() }].sort((a, b) => a.at - b.at),
        })),
      ),

    deleteReading: (id) =>
      update((data) =>
        withCurrentPlan(data, (plan) => ({
          ...plan,
          readings: plan.readings.filter((r) => r.id !== id),
        })),
      ),

    updateSettings: (patch) =>
      update((data) => ({ ...data, settings: { ...data.settings, ...patch } })),
  };
}
