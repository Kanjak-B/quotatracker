import { router } from 'expo-router';
import type { ReactNode } from 'react';

import { EmptyState, LoadingState, ScreenContainer } from '../../components';
import { useQuotaData } from '../../storage/QuotaDataProvider';
import type { StoredData, StoredPlan } from '../../storage/types';
import { strings } from '../../strings';

type Props = {
  children: (plan: StoredPlan, data: StoredData) => ReactNode;
};

/** Renders children only once data is loaded and a current plan exists. */
export function PlanGate({ children }: Props) {
  const { data, error } = useQuotaData();
  if (!data) {
    return error ? (
      <ScreenContainer>
        <EmptyState title={strings.errors.loadFailed} message={error.message} />
      </ScreenContainer>
    ) : (
      <LoadingState />
    );
  }
  if (!data.currentPlan) {
    return (
      <ScreenContainer>
        <EmptyState
          title={strings.noPlan.title}
          message={strings.noPlan.message}
          actionLabel={strings.noPlan.action}
          onAction={() => router.push('/plan/new')}
        />
      </ScreenContainer>
    );
  }
  return children(data.currentPlan, data);
}
