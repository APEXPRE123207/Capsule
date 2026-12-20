

import { useTranslation } from 'react-i18next';
import IslandPageLoading from '../../components/islandPageLoading';
import type { ReactElement } from 'react';
import type { MaxExpandTab } from '../../../store/types';

interface MaxExpandLoadingProps {
  activeTab: MaxExpandTab;
  performanceModeEnabled: boolean;
  launcherVisible?: boolean;
}

export default function MaxExpandLoading({ activeTab, performanceModeEnabled, launcherVisible = false }: MaxExpandLoadingProps): ReactElement | null {
  const { t } = useTranslation();
  if (!performanceModeEnabled) return null;

  return (
    <IslandPageLoading title={t('maxExpand.loadingPage', { page: t(launcherVisible ? 'maxExpand.appMode.title' : `maxExpand.nav.${activeTab}`) })}
      description={t(launcherVisible ? 'maxExpand.appMode.hint' : `maxExpand.loadingDescriptions.${activeTab}`)}
      performanceModeEnabled={performanceModeEnabled}
    />
  );
}
