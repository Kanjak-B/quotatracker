import { useEffect } from 'react';
import { View } from 'react-native';

import { Button, Card, Icon, Text } from '../../components';
import { SMS_CAPTURE_PATTERN } from '../../config';
import { parseQuotaSms, type ParsedSms, type SmsLabels } from '../../core/sms';
import { strings } from '../../strings';
import { useTheme } from '../../theme';
import { formatCountdown } from '../../utils/format';
import { smsListener, type SmsListener } from './listen';
import { useSmsListen } from './listen/useSmsListen';

const s = strings.reading;

type Props = {
  labels: SmsLabels;
  onParsed: (parsed: ParsedSms, at: number) => void;
  onUsePaste: () => void;
  /** Link to manual entry / clipboard, shown while idle. */
  onOtherModes?: () => void;
  listener?: SmsListener;
};

/** "Écoute SMS" mode: listening window, then the parsed SMS goes to confirmation. */
export function ListenReading({
  labels,
  onParsed,
  onUsePaste,
  onOtherModes,
  listener = smsListener,
}: Props) {
  const theme = useTheme();
  const { state, remainingMs, start, stop, reset } = useSmsListen(listener, SMS_CAPTURE_PATTERN);
  const parsed = state.status === 'received' ? parseQuotaSms(state.sms.body, labels) : null;

  useEffect(() => {
    if (state.status === 'received' && parsed?.ok) {
      onParsed(parsed.value, state.sms.receivedAt);
      reset();
    }
  }, [state, parsed, onParsed, reset]);

  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
        <View
          style={{
            width: theme.sizes.iconBadge,
            height: theme.sizes.iconBadge,
            borderRadius: theme.radii.md,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.primarySoft,
          }}
        >
          <Icon name="chatbubble-ellipses-outline" color="primary" />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="subtitle">{strings.home.listenTitle}</Text>
          <Text variant="caption" tone="textMuted">
            {strings.home.listenHint}
          </Text>
        </View>
      </View>

      {state.status === 'idle' ? (
        <>
          <Button label={s.listen.start} onPress={start} icon="radio-outline" size="large" />
          {onOtherModes ? (
            <Button
              label={strings.home.otherModes}
              variant="ghost"
              icon="create-outline"
              onPress={onOtherModes}
            />
          ) : null}
        </>
      ) : null}

      {state.status === 'requesting' ? <Text tone="textMuted">{s.listen.requesting}</Text> : null}

      {state.status === 'listening' ? (
        <>
          <Text
            variant="display"
            tone="primary"
            style={{ textAlign: 'center' }}
            accessibilityLiveRegion="polite"
            accessibilityLabel={s.listen.listening(formatCountdown(remainingMs))}
          >
            {formatCountdown(remainingMs)}
          </Text>
          <Text tone="textMuted" style={{ textAlign: 'center' }}>
            {s.listen.listeningHint}
          </Text>
          <Button label={s.listen.stop} variant="secondary" onPress={stop} />
        </>
      ) : null}

      {parsed && !parsed.ok ? (
        <>
          <Text tone="danger">{s[parsed.error]}</Text>
          <Button label={s.listen.usePaste} variant="secondary" onPress={onUsePaste} />
          <Button label={s.listen.retry} variant="ghost" onPress={reset} />
        </>
      ) : null}

      {state.status === 'expired' ? (
        <>
          <Text tone="warning">{s.listen.expired}</Text>
          <Button label={s.listen.retry} onPress={start} />
        </>
      ) : null}

      {state.status === 'denied' ? (
        <>
          <Text tone="danger">{state.blocked ? s.listen.blocked : s.listen.denied}</Text>
          <Button label={s.listen.usePaste} variant="secondary" onPress={onUsePaste} />
          {!state.blocked ? (
            <Button label={s.listen.retry} variant="ghost" onPress={start} />
          ) : null}
        </>
      ) : null}
    </Card>
  );
}
