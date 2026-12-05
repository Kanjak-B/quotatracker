import { useEffect } from 'react';

import { Button, Card, Text } from '../../components';
import { SMS_CAPTURE_PATTERN } from '../../config';
import { parseQuotaSms, type ParsedSms, type SmsLabels } from '../../core/sms';
import { strings } from '../../strings';
import { formatCountdown } from '../../utils/format';
import { smsListener, type SmsListener } from './listen';
import { useSmsListen } from './listen/useSmsListen';

const s = strings.reading;

type Props = {
  labels: SmsLabels;
  onParsed: (parsed: ParsedSms, at: number) => void;
  onUsePaste: () => void;
  listener?: SmsListener;
};

/** "Écoute SMS" mode: listening window, then the parsed SMS goes to confirmation. */
export function ListenReading({ labels, onParsed, onUsePaste, listener = smsListener }: Props) {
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
      {state.status === 'idle' ? (
        <>
          {s.listen.steps.map((step) => (
            <Text key={step}>{step}</Text>
          ))}
          <Button label={s.listen.start} onPress={start} />
        </>
      ) : null}

      {state.status === 'requesting' ? <Text tone="textMuted">{s.listen.requesting}</Text> : null}

      {state.status === 'listening' ? (
        <>
          <Text variant="subtitle" accessibilityLiveRegion="polite">
            {s.listen.listening(formatCountdown(remainingMs))}
          </Text>
          <Text tone="textMuted">{s.listen.steps[1]}</Text>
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
