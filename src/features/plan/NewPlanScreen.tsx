import { router } from 'expo-router';
import { useState } from 'react';

import {
  Button,
  Card,
  DateTimeField,
  ScreenContainer,
  StatBox,
  Text,
  TextField,
} from '../../components';
import { DEFAULT_PERIOD_DAYS } from '../../config';
import { validatePlan } from '../../core/input';
import { DAY_MS, dailyCap, durationDays } from '../../core/quota';
import { useQuotaData } from '../../storage/QuotaDataProvider';
import { strings } from '../../strings';
import { formatDays, formatNumber } from '../../utils/format';
import { showToast } from '../../utils/notify';
import { fieldErrorText } from '../shared/errors';

const s = strings.planForm;
const MINUTE_MS = 60 * 1000;

export function NewPlanScreen() {
  const { data, startPlan } = useQuotaData();
  const [start, setStart] = useState(() => Math.floor(Date.now() / MINUTE_MS) * MINUTE_MS);
  const [end, setEnd] = useState(() => start + DEFAULT_PERIOD_DAYS * DAY_MS);
  const [endEdited, setEndEdited] = useState(false);
  const [lot1, setLot1] = useState('');
  const [lot2, setLot2] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const result = validatePlan({ start, end, lot1, lot2 });
  const errors = submitted && !result.ok ? result.errors : {};

  const changeStart = (value: number) => {
    setStart(value);
    // The end follows the start (+ default duration) until edited by hand.
    if (!endEdited) setEnd(value + DEFAULT_PERIOD_DAYS * DAY_MS);
  };

  const changeEnd = (value: number) => {
    setEnd(value);
    setEndEdited(true);
  };

  const submit = async () => {
    setSubmitted(true);
    if (!result.ok) return;
    setSaving(true);
    setSaveError(false);
    try {
      await startPlan(result.plan);
      showToast(s.created);
      if (router.canGoBack()) router.back();
      else router.replace('/');
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <Card>
        <DateTimeField label={s.start} value={start} onChange={changeStart} />
        <DateTimeField
          label={s.end}
          value={end}
          onChange={changeEnd}
          error={fieldErrorText(errors.end)}
        />
        <TextField
          label={s.lot1}
          value={lot1}
          onChangeText={setLot1}
          error={fieldErrorText(errors.lot1)}
        />
        <TextField
          label={s.lot2}
          value={lot2}
          onChangeText={setLot2}
          error={fieldErrorText(errors.lot2)}
        />
      </Card>

      {result.ok ? (
        <Card style={{ flexDirection: 'row' }}>
          <StatBox
            label={s.capPreview}
            value={formatNumber(dailyCap(result.plan), 2)}
            unit={strings.units.mbPerDay}
          />
          <StatBox label={s.duration} value={formatDays(durationDays(result.plan))} />
        </Card>
      ) : null}

      {data?.currentPlan ? <Text tone="textMuted">{s.archiveNote}</Text> : null}
      {saveError ? <Text tone="danger">{strings.errors.saveFailed}</Text> : null}
      <Button label={s.submit} onPress={submit} disabled={saving} />
    </ScreenContainer>
  );
}
