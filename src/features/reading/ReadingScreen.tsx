import { ScreenContainer, Text } from '../../components';
import { strings } from '../../strings';
import { PlanGate } from '../shared/PlanGate';

export function ReadingScreen() {
  return (
    <PlanGate>
      {() => (
        <ScreenContainer>
          <Text>{strings.tabs.reading}</Text>
        </ScreenContainer>
      )}
    </PlanGate>
  );
}
