import { useState } from 'react';

import { Button, Card, DateTimeField, TextField } from '../../components';
import { validateReading, type ReadingErrors } from '../../core/input';
import type { Plan } from '../../core/types';
import { strings } from '../../strings';
import { formatNumber } from '../../utils/format';
import { fieldErrorText } from '../shared/errors';

const s = strings.reading;

type Props = {
  plan: Plan;
  /** Lot 2 is pre-filled with this value (last reading, or initial amount). */
  lastLot2: number;
  /** Resolves true when saved. */
  onSave: (at: number, lot1: number, lot2: number) => Promise<boolean>;
};

export function ManualReadingForm({ plan, lastLot2, onSave }: Props) {
  const [at, setAt] = useState(() => Date.now());
  const [lot1, setLot1] = useState('');
  const [lot2, setLot2] = useState(() => formatNumber(lastLot2, 2));
  const [errors, setErrors] = useState<ReadingErrors>({});
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const result = validateReading({ at, lot1, lot2 }, plan, Date.now());
    if (!result.ok) return setErrors(result.errors);
    setErrors({});
    setSaving(true);
    try {
      if (await onSave(at, result.lot1, result.lot2)) {
        setLot1('');
        setAt(Date.now());
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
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
      <DateTimeField label={s.at} value={at} onChange={setAt} error={fieldErrorText(errors.at)} />
      <Button label={s.save} onPress={submit} disabled={saving} />
    </Card>
  );
}
