

import { useTranslation } from 'react-i18next';
import IslandPageLoading from '../../../components/islandPageLoading';
import { useExpandedTransitionLoading } from '../hooks/useExpandedTransitionLoading';
import type { ReactElement } from 'react';

export function ExpandedTransitionLoading(): ReactElement {
  const { t } = useTranslation();
  const { activeTab, performanceModeEnabled } = useExpandedTransitionLoading();

  return (
    <IslandPageLoading title={t('expanded.loadingPage', { page: t(`expanded.nav.${activeTab}`) })}
      description={t(`expanded.loadingDescriptions.${activeTab}`)}
      performanceModeEnabled={performanceModeEnabled}
    />
  );
}
