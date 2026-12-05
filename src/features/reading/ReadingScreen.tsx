import { router } from 'expo-router';
import { useCallback, useState } from 'react';

import { ScreenContainer, SegmentedControl, Text } from '../../components';
import type { ParsedSms } from '../../core/sms';
import type { Reading, ReadingSource } from '../../core/types';
import { useQuotaData } from '../../storage/QuotaDataProvider';
import type { StoredData, StoredPlan } from '../../storage/types';
import { strings } from '../../strings';
import { readingTimeError } from '../../core/input';
import { reportFailure, showToast } from '../../utils/notify';
import { PlanGate } from '../shared/PlanGate';
import { ClipboardReading } from './ClipboardReading';
import { ListenReading } from './ListenReading';
import { ManualReadingForm } from './ManualReadingForm';
import { ReadingConfirmation } from './ReadingConfirmation';
import { RecentReadings } from './RecentReadings';

const s = strings.reading;

type Mode = 'manual' | 'clipboard' | 'listen';
const modes = [
  { value: 'manual', label: s.modes.manual },
  { value: 'clipboard', label: s.modes.clipboard },
  { value: 'listen', label: s.modes.listen },
] as const;

type Pending = { parsed: ParsedSms; at: number; source: ReadingSource };

export function ReadingScreen() {
  return <PlanGate>{(plan, data) => <ReadingContent plan={plan} data={data} />}</PlanGate>;
}

function ReadingContent({ plan, data }: { plan: StoredPlan; data: StoredData }) {
  const { addReading, deleteReading, updateCurrentPlanEnd } = useQuotaData();
  const [mode, setMode] = useState<Mode>('manual');
  const [pending, setPending] = useState<Pending | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const last = plan.readings[plan.readings.length - 1];

  /** Saves any reading (manual, clipboard, SMS); resolves true on success. */
  const save = async (reading: Reading): Promise<boolean> => {
    const timeError = readingTimeError(reading.at, plan, Date.now());
    if (timeError) {
      setSaveError(strings.errors[timeError]);
      return false;
    }
    setSaving(true);
    setSaveError(null);
    try {
      await addReading(reading);
      setPending(null);
      showToast(s.saved);
      router.navigate('/');
      return true;
    } catch {
      setSaveError(strings.errors.saveFailed);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const onClipboard = useCallback(
    (parsed: ParsedSms, at: number) => setPending({ parsed, at, source: 'clipboard' }),
    [],
  );
  const onSms = useCallback(
    (parsed: ParsedSms, at: number) => setPending({ parsed, at, source: 'sms' }),
    [],
  );

  const updateEnd = (end: number) =>
    reportFailure(updateCurrentPlanEnd(end).then(() => showToast(s.endUpdated)));

  return (
    <ScreenContainer>
      {pending ? (
        <ReadingConfirmation
          parsed={pending.parsed}
          at={pending.at}
          planStart={plan.start}
          planEnd={plan.end}
          saving={saving}
          onConfirm={() =>
            save({
              at: pending.at,
              lot1Remaining: pending.parsed.lot1Remaining,
              lot2Remaining: pending.parsed.lot2Remaining,
              source: pending.source,
            })
          }
          onCancel={() => {
            setPending(null);
            setSaveError(null);
          }}
          onUpdateEnd={updateEnd}
        />
      ) : (
        <>
          <SegmentedControl options={modes} value={mode} onChange={setMode} />
          {mode === 'manual' ? (
            <ManualReadingForm
              plan={plan}
              lastLot2={last ? last.lot2Remaining : plan.lot2Initial}
              onSave={(at, lot1Remaining, lot2Remaining) =>
                save({ at, lot1Remaining, lot2Remaining, source: 'manual' })
              }
            />
          ) : null}
          {mode === 'clipboard' ? (
            <ClipboardReading labels={data.settings.smsLabels} onParsed={onClipboard} />
          ) : null}
          {mode === 'listen' ? (
            <ListenReading
              labels={data.settings.smsLabels}
              onParsed={onSms}
              onUsePaste={() => setMode('clipboard')}
            />
          ) : null}
        </>
      )}
      {saveError ? <Text tone="danger">{saveError}</Text> : null}
      <RecentReadings
        readings={plan.readings}
        onDelete={(id) => reportFailure(deleteReading(id))}
      />
    </ScreenContainer>
  );
}
