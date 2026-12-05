import { router } from 'expo-router';
import { View } from 'react-native';

import {
  Button,
  Card,
  Divider,
  EmptyState,
  LoadingState,
  ScreenContainer,
  Text,
} from '../../components';
import { useQuotaData } from '../../storage/QuotaDataProvider';
import { strings } from '../../strings';
import { useTheme } from '../../theme';
import { confirmAction, reportFailure } from '../../utils/notify';
import { PlanSummary } from './PlanSummary';
import { SmsLabelsForm } from './SmsLabelsForm';

const s = strings.settings;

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
        <Button label={s.newPlan} onPress={openNewPlan} />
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
    </ScreenContainer>
  );
}
