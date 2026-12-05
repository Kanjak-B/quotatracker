import { ScreenContainer, Text } from '../../components';
import { strings } from '../../strings';
import { PlanGate } from '../shared/PlanGate';

export function HomeScreen() {
  return (
    <PlanGate>
      {() => (
        <ScreenContainer>
          <Text>{strings.tabs.home}</Text>
        </ScreenContainer>
      )}
    </PlanGate>
  );
}
