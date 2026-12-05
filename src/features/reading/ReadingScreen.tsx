import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';

import { ScreenContainer, SegmentedControl, Text } from '../../components';
import type { ParsedSms } from '../../core/sms';
import { useQuotaData } from '../../storage/QuotaDataProvider';
import type { StoredData, StoredPlan } from '../../storage/types';
import { strings } from '../../strings';
import { reportFailure } from '../../utils/notify';
import { PlanGate } from '../shared/PlanGate';
import { ClipboardReading } from './ClipboardReading';
import { ManualReadingForm } from './ManualReadingForm';
import { ReadingConfirmation } from './ReadingConfirmation';
import { RecentReadings } from './RecentReadings';
import { useReadingSaver } from './useReadingSaver';

const s = strings.reading;

// SMS listening lives on the Home screen; this tab keeps manual entry and clipboard.
export type ReadingMode = 'manual' | 'clipboard';
const modes = [
  { value: 'manual', label: s.modes.manual },
  { value: 'clipboard', label: s.modes.clipboard },
] as const;

type Pending = { parsed: ParsedSms; at: number };

export function ReadingScreen() {
  return <PlanGate>{(plan, data) => <ReadingContent plan={plan} data={data} />}</PlanGate>;
}

function ReadingContent({ plan, data }: { plan: StoredPlan; data: StoredData }) {
  const { deleteReading } = useQuotaData();
  // `?mode=clipboard` opens the clipboard mode (link from the Home listen card).
  const params = useLocalSearchParams<{ mode?: ReadingMode }>();
  const [mode, setMode] = useState<ReadingMode>(params.mode ?? 'manual');
  const [pending, setPending] = useState<Pending | null>(null);
  const { save, saving, error, clearError, updateEnd } = useReadingSaver(plan, () => {
    setPending(null);
    router.navigate('/');
  });

  // The tab stays mounted: follow a new `mode` param (state adjusted during render).
  const [modeParam, setModeParam] = useState(params.mode);
  if (params.mode !== modeParam) {
    setModeParam(params.mode);
    if (params.mode) setMode(params.mode);
  }

  const last = plan.readings[plan.readings.length - 1];
  const onClipboard = useCallback(
    (parsed: ParsedSms, at: number) => setPending({ parsed, at }),
    [],
  );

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
              source: 'clipboard',
            })
          }
          onCancel={() => {
            setPending(null);
            clearError();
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
          ) : (
            <ClipboardReading labels={data.settings.smsLabels} onParsed={onClipboard} />
          )}
        </>
      )}
      {error ? <Text tone="danger">{error}</Text> : null}
      <RecentReadings
        readings={plan.readings}
        onDelete={(id) => reportFailure(deleteReading(id))}
      />
    </ScreenContainer>
  );
}
