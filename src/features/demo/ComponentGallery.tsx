// Temporary screen (phase 1): removed in phase 2.
import { useState } from 'react';
import { View } from 'react-native';

import {
  Button,
  Card,
  Divider,
  EmptyState,
  ProgressBar,
  ScreenContainer,
  StatBox,
  StatusBadge,
  Text,
  TextField,
} from '../../components';
import { strings } from '../../strings';
import { useTheme } from '../../theme';
import { formatNumber } from '../../utils/format';

const s = strings.demo;
const noop = () => {};

// Sample values from the reference example (doc/exemple_quota_internet_2026-12_2027-01.md).
const sample = { lot1: 20188, lot2: 20510, total: 41020, theoretical: 39652.67, cap: 1367.33 };

export function ComponentGallery() {
  const theme = useTheme();
  const [value, setValue] = useState('');
  const invalid = value !== '' && Number.isNaN(Number(value.replace(',', '.')));

  return (
    <ScreenContainer>
      <Text variant="title">{s.title}</Text>
      <Text tone="textMuted">{s.subtitle}</Text>

      <Card>
        <Text variant="subtitle">{s.badges}</Text>
        <StatusBadge status="ahead" detail={s.badgeAheadDetail} size="lg" />
        <StatusBadge status="onTrack" />
        <StatusBadge status="behind" detail={s.badgeBehindDetail} />
      </Card>

      <Card>
        <Text variant="subtitle">{s.progress}</Text>
        <ProgressBar
          accessibilityLabel={s.progressLabel}
          segments={[
            { ratio: sample.lot1 / sample.total, color: 'lot1' },
            { ratio: sample.lot2 / sample.total, color: 'lot2' },
          ]}
          marker={sample.theoretical / sample.total}
        />
        <Text variant="caption" tone="textMuted">
          {s.progressLabel}
        </Text>
      </Card>

      <Card>
        <Text variant="subtitle">{s.stats}</Text>
        <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
          <StatBox
            label={s.statRemaining}
            value={formatNumber(sample.lot1 + sample.lot2)}
            unit={strings.units.mb}
          />
          <StatBox
            label={s.statCap}
            value={formatNumber(sample.cap, 2)}
            unit={strings.units.mbPerDay}
          />
          <StatBox label={s.statDaysLeft} value={formatNumber(29)} unit={strings.units.days} />
        </View>
      </Card>

      <Card>
        <Text variant="subtitle">{s.typography}</Text>
        <Text variant="title">{s.textTitle}</Text>
        <Text variant="subtitle">{s.textSubtitle}</Text>
        <Text>{s.textBody}</Text>
        <Text variant="caption" tone="textMuted">
          {s.textCaption}
        </Text>
        <Text variant="number">{formatNumber(sample.total)}</Text>
      </Card>

      <Card>
        <Text variant="subtitle">{s.buttons}</Text>
        <Button label={s.buttonPrimary} onPress={noop} />
        <Button label={s.buttonSecondary} variant="secondary" onPress={noop} />
        <Button label={s.buttonGhost} variant="ghost" onPress={noop} />
        <Button label={s.buttonDisabled} onPress={noop} disabled />
      </Card>

      <Card>
        <Text variant="subtitle">{s.fields}</Text>
        <TextField
          label={s.fieldLabel}
          value={value}
          onChangeText={setValue}
          error={invalid ? s.fieldError : undefined}
        />
      </Card>

      <Card>
        <Text variant="subtitle">{s.empty}</Text>
        <Divider />
        <EmptyState
          title={s.emptyTitle}
          message={s.emptyMessage}
          actionLabel={s.emptyAction}
          onAction={noop}
        />
      </Card>
    </ScreenContainer>
  );
}
