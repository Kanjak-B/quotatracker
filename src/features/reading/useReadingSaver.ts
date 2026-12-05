import { useCallback, useState } from 'react';

import { readingTimeError } from '../../core/input';
import type { Plan, Reading } from '../../core/types';
import { useQuotaData } from '../../storage/QuotaDataProvider';
import { strings } from '../../strings';
import { reportFailure, showToast } from '../../utils/notify';

/** Saving a reading (any source) and updating the plan end, shared by Home and Relevé. */
export function useReadingSaver(plan: Plan, onSaved?: () => void) {
  const { addReading, updateCurrentPlanEnd } = useQuotaData();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Resolves true when saved; otherwise `error` explains why. */
  const save = async (reading: Reading): Promise<boolean> => {
    const timeError = readingTimeError(reading.at, plan, Date.now());
    if (timeError) {
      setError(strings.errors[timeError]);
      return false;
    }
    setSaving(true);
    setError(null);
    try {
      await addReading(reading);
      showToast(strings.reading.saved);
      onSaved?.();
      return true;
    } catch {
      setError(strings.errors.saveFailed);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const updateEnd = (end: number) =>
    reportFailure(updateCurrentPlanEnd(end).then(() => showToast(strings.reading.endUpdated)));

  const clearError = useCallback(() => setError(null), []);

  return { save, saving, error, clearError, updateEnd };
}
