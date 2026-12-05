import { ScreenContainer, Text } from '../../components';
import { strings } from '../../strings';
import { PlanGate } from '../shared/PlanGate';

export function ForecastScreen() {
  return (
    <PlanGate>
      {() => (
        <ScreenContainer>
          <Text>{strings.tabs.forecast}</Text>
        </ScreenContainer>
      )}
    </PlanGate>
  );
}
