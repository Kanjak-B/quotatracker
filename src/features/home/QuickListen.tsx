import { router } from 'expo-router';
import { useCallback, useState } from 'react';

import { Text } from '../../components';
import type { ParsedSms, SmsLabels } from '../../core/sms';
import type { Plan } from '../../core/types';
import { ListenReading } from '../reading/ListenReading';
import { ReadingConfirmation } from '../reading/ReadingConfirmation';
import { useReadingSaver } from '../reading/useReadingSaver';

type Pending = { parsed: ParsedSms; at: number };

type Props = { plan: Plan; labels: SmsLabels };

/** Home "Écouter" card: listening window, then confirmation of the parsed SMS, in place. */
export function QuickListen({ plan, labels }: Props) {
  const [pending, setPending] = useState<Pending | null>(null);
  const { save, saving, error, clearError, updateEnd } = useReadingSaver(plan, () =>
    setPending(null),
  );
  const onParsed = useCallback((parsed: ParsedSms, at: number) => setPending({ parsed, at }), []);
  const openReading = (mode: 'manual' | 'clipboard') =>
    router.navigate({ pathname: '/reading', params: { mode } });

  if (pending) {
    return (
      <>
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
              source: 'sms',
            })
          }
          onCancel={() => {
            setPending(null);
            clearError();
          }}
          onUpdateEnd={updateEnd}
        />
        {error ? <Text tone="danger">{error}</Text> : null}
      </>
    );
  }

  return (
    <ListenReading
      labels={labels}
      onParsed={onParsed}
      onUsePaste={() => openReading('clipboard')}
      onOtherModes={() => openReading('manual')}
    />
  );
}
