import { View } from 'react-native';

import { Button, Card, StatBox, Text } from '../../components';
import { EXPIRATION_TOLERANCE_MS } from '../../config';
import type { ParsedSms } from '../../core/sms';
import { strings } from '../../strings';
import { useTheme } from '../../theme';
import { formatDateTime, formatNumber } from '../../utils/format';
import { confirmAction } from '../../utils/notify';

const s = strings.reading;

type Props = {
  parsed: ParsedSms;
  at: number;
  planStart: number;
  planEnd: number;
  saving?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onUpdateEnd: (end: number) => void;
};

/** Summary of a parsed SMS, confirmed by the user before saving. */
export function ReadingConfirmation({
  parsed,
  at,
  planStart,
  planEnd,
  saving = false,
  onConfirm,
  onCancel,
  onUpdateEnd,
}: Props) {
  const theme = useTheme();
  const { expiration } = parsed;
  // Only a plausible end (after the plan start) can replace the current one.
  const endDiffers =
    expiration !== null &&
    expiration > planStart &&
    Math.abs(expiration - planEnd) > EXPIRATION_TOLERANCE_MS;

  return (
    <Card>
      <Text variant="subtitle">{s.confirmTitle}</Text>
      <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
        <StatBox
          label={strings.lots.lot1}
          value={formatNumber(parsed.lot1Remaining)}
          unit={strings.units.mb}
        />
        <StatBox
          label={strings.lots.lot2}
          value={formatNumber(parsed.lot2Remaining)}
          unit={strings.units.mb}
        />
      </View>
      <Text tone="textMuted">{`${s.receivedAt} ${formatDateTime(at)}`}</Text>
      {expiration !== null ? (
        <Text tone="textMuted">{`${s.expiration} : ${formatDateTime(expiration)}`}</Text>
      ) : null}
      {endDiffers && expiration !== null ? (
        <>
          <Text tone="warning">
            {s.expirationDiffers(formatDateTime(expiration), formatDateTime(planEnd))}
          </Text>
          <Button
            label={s.updateEnd}
            variant="secondary"
            onPress={() =>
              confirmAction(
                s.updateEndTitle,
                s.updateEndMessage(formatDateTime(expiration)),
                strings.common.confirm,
                () => onUpdateEnd(expiration),
              )
            }
          />
        </>
      ) : null}
      <Button label={strings.common.confirm} onPress={onConfirm} disabled={saving} />
      <Button label={strings.common.cancel} variant="ghost" onPress={onCancel} />
    </Card>
  );
}
