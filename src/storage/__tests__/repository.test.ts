import { SMS_LOT_LABELS } from '../../config';
import type { Plan, Reading } from '../../core/types';
import { SCHEMA_VERSION, migrate } from '../migrations';
import { STORAGE_KEY, createQuotaRepository } from '../repository';
import type { KeyValueStore } from '../types';

function memoryStore(initial?: unknown): KeyValueStore & { items: Map<string, string> } {
  const items = new Map<string, string>();
  if (initial !== undefined) items.set(STORAGE_KEY, JSON.stringify(initial));
  return {
    items,
    getItem: async (key) => items.get(key) ?? null,
    setItem: async (key, value) => {
      items.set(key, value);
    },
  };
}

const plan: Plan = { start: 1000, end: 2000, lot1Initial: 20510, lot2Initial: 20510 };
const reading = (at: number, lot1 = 100): Reading => ({
  at,
  lot1Remaining: lot1,
  lot2Remaining: 200,
  source: 'manual',
});

function setup(initial?: unknown) {
  const store = memoryStore(initial);
  let n = 0;
  const repo = createQuotaRepository(store, () => `id${++n}`);
  return { store, repo };
}

describe('QuotaRepository', () => {
  it('starts empty with default settings', async () => {
    const { repo } = setup();
    expect(await repo.load()).toEqual({
      schemaVersion: SCHEMA_VERSION,
      currentPlan: null,
      history: [],
      settings: { smsLabels: SMS_LOT_LABELS, themeMode: 'system' },
    });
  });

  it('persists a new plan', async () => {
    const { repo, store } = setup();
    await repo.startPlan(plan);
    const reloaded = await createQuotaRepository(store).load();
    expect(reloaded.currentPlan).toEqual({ ...plan, id: 'id1', readings: [] });
  });

  it('archives the previous plan with its readings', async () => {
    const { repo } = setup();
    await repo.startPlan(plan);
    await repo.addReading(reading(1500));
    const data = await repo.startPlan({ ...plan, start: 3000, end: 4000 });
    expect(data.currentPlan).toMatchObject({ id: 'id3', start: 3000, readings: [] });
    expect(data.history).toHaveLength(1);
    expect(data.history[0]).toMatchObject({ id: 'id1', readings: [{ id: 'id2', at: 1500 }] });
  });

  it('deletes an archived plan', async () => {
    const { repo } = setup();
    await repo.startPlan(plan);
    await repo.startPlan(plan);
    const data = await repo.deleteArchivedPlan('id1');
    expect(data.history).toEqual([]);
    expect(data.currentPlan?.id).toBe('id2');
  });

  it('keeps readings sorted by date and deletes them by id', async () => {
    const { repo } = setup();
    await repo.startPlan(plan);
    await repo.addReading(reading(1800));
    await repo.addReading(reading(1200));
    let data = await repo.load();
    expect(data.currentPlan?.readings.map((r) => r.at)).toEqual([1200, 1800]);
    data = await repo.deleteReading('id2');
    expect(data.currentPlan?.readings.map((r) => r.id)).toEqual(['id3']);
  });

  it('refuses a reading without a current plan', async () => {
    const { repo } = setup();
    await expect(repo.addReading(reading(1500))).rejects.toThrow('No current plan');
    expect((await repo.load()).currentPlan).toBeNull();
  });

  it('serializes concurrent writes', async () => {
    const { repo } = setup();
    await repo.startPlan(plan);
    await Promise.all([repo.addReading(reading(1100)), repo.addReading(reading(1200))]);
    expect((await repo.load()).currentPlan?.readings).toHaveLength(2);
  });

  it('updates the end of the current plan', async () => {
    const { repo } = setup();
    await expect(repo.updateCurrentPlanEnd(3000)).rejects.toThrow('No current plan');
    await repo.startPlan(plan);
    expect((await repo.updateCurrentPlanEnd(3000)).currentPlan?.end).toBe(3000);
  });

  it('updates settings partially', async () => {
    const { repo } = setup();
    const data = await repo.updateSettings({ smsLabels: { lot1: 'A', lot2: 'B' } });
    expect(data.settings.smsLabels).toEqual({ lot1: 'A', lot2: 'B' });
  });
});

describe('migrate', () => {
  it('runs migrations step by step up to the target version', () => {
    const migrations = {
      0: (doc: { schemaVersion: number }) => ({ ...doc, a: true }),
      1: (doc: { schemaVersion: number }) => ({ ...doc, b: true }),
    };
    expect(migrate({ schemaVersion: 0 }, migrations, 2)).toEqual({
      schemaVersion: 2,
      a: true,
      b: true,
    });
  });

  it('upgrades v1 data with the default theme preference', () => {
    const v1 = {
      schemaVersion: 1,
      currentPlan: null,
      history: [],
      settings: { smsLabels: { lot1: 'A', lot2: 'B' } },
    };
    expect(migrate(v1)).toEqual({
      ...v1,
      schemaVersion: SCHEMA_VERSION,
      settings: { smsLabels: { lot1: 'A', lot2: 'B' }, themeMode: 'system' },
    });
  });

  it('rejects unknown or newer data instead of dropping it', () => {
    expect(() => migrate({ foo: 1 })).toThrow('missing schemaVersion');
    expect(() => migrate({ schemaVersion: SCHEMA_VERSION + 1 })).toThrow('newer');
    expect(() => migrate({ schemaVersion: 0 }, {}, 1)).toThrow('No migration');
  });
});
