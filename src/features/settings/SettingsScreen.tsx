import { router } from 'expo-router';
import { View } from 'react-native';

import {
  Button,
  Card,
  Divider,
  EmptyState,
  ListRow,
  LoadingState,
  ScreenContainer,
  SegmentedControl,
  Text,
} from '../../components';
import { useQuotaData } from '../../storage/QuotaDataProvider';
import { strings } from '../../strings';
import { useTheme, type ThemeMode } from '../../theme';
import { confirmAction, reportFailure } from '../../utils/notify';
import { PlanSummary } from './PlanSummary';
import { SmsLabelsForm } from './SmsLabelsForm';

const s = strings.settings;

const themeModes: readonly { value: ThemeMode; label: string }[] = [
  { value: 'system', label: strings.theme.modes.system },
  { value: 'light', label: strings.theme.modes.light },
  { value: 'dark', label: strings.theme.modes.dark },
];

export function SettingsScreen() {
  const theme = useTheme();
  const { data, deleteArchivedPlan, updateSettings } = useQuotaData();
  if (!data) return <LoadingState />;

  const openNewPlan = () => router.push('/plan/new');

  return (
    <ScreenContainer>
      <Card>
        <Text variant="subtitle">{s.currentPlan}</Text>
        {data.currentPlan ? (
          <PlanSummary plan={data.currentPlan} />
        ) : (
          <EmptyState title={strings.noPlan.title} message={strings.noPlan.message} />
        )}
        <Button label={s.newPlan} onPress={openNewPlan} icon="add-circle-outline" />
      </Card>

      <Card>
        <Text variant="subtitle">{strings.theme.appearance}</Text>
        <SegmentedControl
          options={themeModes}
          value={data.settings.themeMode}
          onChange={(themeMode) => reportFailure(updateSettings({ themeMode }))}
        />
        <Text variant="caption" tone="textMuted">
          {strings.theme.appearanceHelp}
        </Text>
      </Card>

      <Card>
        <Text variant="subtitle">{s.history}</Text>
        {data.history.length === 0 ? <Text tone="textMuted">{s.historyEmpty}</Text> : null}
        {data.history.map((plan, index) => (
          <View key={plan.id} style={{ gap: theme.spacing.sm }}>
            {index > 0 ? <Divider /> : null}
            <PlanSummary plan={plan} />
            <Text variant="caption" tone="textMuted">
              {s.readingsCount(plan.readings.length)}
            </Text>
            <Button
              label={strings.common.delete}
              variant="ghost"
              onPress={() =>
                confirmAction(
                  s.deletePlanTitle,
                  s.deletePlanMessage,
                  strings.common.delete,
                  () => reportFailure(deleteArchivedPlan(plan.id)),
                  true,
                )
              }
            />
          </View>
        ))}
      </Card>

      <SmsLabelsForm
        labels={data.settings.smsLabels}
        onSave={(smsLabels) => updateSettings({ smsLabels })}
      />

      <Card>
        <ListRow
          icon="information-circle-outline"
          label={strings.about.open}
          value={strings.about.openHint}
          onPress={() => router.push('/about')}
        />
      </Card>
    </ScreenContainer>
  );
}
