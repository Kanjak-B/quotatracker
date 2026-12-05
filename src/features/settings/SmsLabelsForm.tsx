import { useState } from 'react';

import { Button, Card, Text, TextField } from '../../components';
import { SMS_LOT_LABELS } from '../../config';
import type { SmsLabels } from '../../core/sms';
import { strings } from '../../strings';
import { showToast } from '../../utils/notify';

const s = strings.settings;

type Props = {
  labels: SmsLabels;
  onSave: (labels: SmsLabels) => Promise<void>;
};

/** Operator labels recognized in the SMS, editable in case the operator changes them. */
export function SmsLabelsForm({ labels, onSave }: Props) {
  const [lot1, setLot1] = useState(labels.lot1);
  const [lot2, setLot2] = useState(labels.lot2);
  const [error, setError] = useState(false);

  const save = async (next: SmsLabels) => {
    const trimmed = { lot1: next.lot1.trim(), lot2: next.lot2.trim() };
    if (!trimmed.lot1 || !trimmed.lot2) return setError(true);
    setError(false);
    setLot1(trimmed.lot1);
    setLot2(trimmed.lot2);
    try {
      await onSave(trimmed);
      showToast(s.labelsSaved);
    } catch {
      showToast(strings.errors.saveFailed);
    }
  };

  return (
    <Card>
      <Text variant="subtitle">{s.advanced}</Text>
      <Text tone="textMuted">{s.smsLabelsHelp}</Text>
      <TextField label={s.smsLabel1} value={lot1} onChangeText={setLot1} numeric={false} />
      <TextField label={s.smsLabel2} value={lot2} onChangeText={setLot2} numeric={false} />
      {error ? <Text tone="danger">{strings.errors.required}</Text> : null}
      <Button label={strings.common.save} onPress={() => save({ lot1, lot2 })} />
      <Button label={s.resetLabels} variant="ghost" onPress={() => save({ ...SMS_LOT_LABELS })} />
    </Card>
  );
}
