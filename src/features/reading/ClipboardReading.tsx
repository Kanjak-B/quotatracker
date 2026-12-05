import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';

import { Button, Card, Text } from '../../components';
import { parseQuotaSms, type ParsedSms, type SmsLabels } from '../../core/sms';
import { strings } from '../../strings';

const s = strings.reading;

type Props = {
  labels: SmsLabels;
  onParsed: (parsed: ParsedSms, at: number) => void;
};

/** Safety net without any permission: reads the copied operator SMS. */
export function ClipboardReading({ labels, onParsed }: Props) {
  const [error, setError] = useState<string | null>(null);

  const paste = async () => {
    const text = await Clipboard.getStringAsync();
    if (!text.trim()) return setError(s.clipboardEmpty);
    const result = parseQuotaSms(text, labels);
    if (!result.ok) return setError(s[result.error]);
    setError(null);
    onParsed(result.value, Date.now());
  };

  return (
    <Card>
      <Text tone="textMuted">{s.pasteHelp}</Text>
      <Button label={s.paste} onPress={paste} />
      {error ? <Text tone="danger">{error}</Text> : null}
    </Card>
  );
}
