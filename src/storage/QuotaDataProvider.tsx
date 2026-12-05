import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import type { Plan, Reading } from '../core/types';
import { kvStore } from './kvStore';
import { createQuotaRepository, type QuotaRepository } from './repository';
import type { Settings, StoredData } from './types';

type QuotaData = {
  /** null while loading. */
  data: StoredData | null;
  error: Error | null;
  startPlan(plan: Plan): Promise<void>;
  deleteArchivedPlan(id: string): Promise<void>;
  updateCurrentPlanEnd(end: number): Promise<void>;
  addReading(reading: Reading): Promise<void>;
  deleteReading(id: string): Promise<void>;
  updateSettings(patch: Partial<Settings>): Promise<void>;
};

const QuotaDataContext = createContext<QuotaData | null>(null);

type Props = { children: ReactNode; repository?: QuotaRepository };

/** Single entry point between the UI and the storage layer. */
export function QuotaDataProvider({ children, repository }: Props) {
  const repo = useMemo(() => repository ?? createQuotaRepository(kvStore), [repository]);
  const [data, setData] = useState<StoredData | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    repo.load().then(setData, setError);
  }, [repo]);

  const run = useCallback(
    async (operation: Promise<StoredData>) => {
      try {
        setData(await operation);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e : new Error(String(e)));
        throw e;
      }
    },
    [setData],
  );

  const value = useMemo<QuotaData>(
    () => ({
      data,
      error,
      startPlan: (plan) => run(repo.startPlan(plan)),
      deleteArchivedPlan: (id) => run(repo.deleteArchivedPlan(id)),
      updateCurrentPlanEnd: (end) => run(repo.updateCurrentPlanEnd(end)),
      addReading: (reading) => run(repo.addReading(reading)),
      deleteReading: (id) => run(repo.deleteReading(id)),
      updateSettings: (patch) => run(repo.updateSettings(patch)),
    }),
    [data, error, repo, run],
  );

  return <QuotaDataContext value={value}>{children}</QuotaDataContext>;
}

export function useQuotaData(): QuotaData {
  const value = useContext(QuotaDataContext);
  if (!value) throw new Error('useQuotaData must be used inside QuotaDataProvider');
  return value;
}
