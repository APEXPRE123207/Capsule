

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SettingsPageNavigation } from '../../SettingsPageNavigation';
import type { AppSettingsPageKey } from '../../../utils/settingsConfig';

export interface AppSettingsPageDotsProps {
  
  appSettingsPage: AppSettingsPageKey;
  expanded: boolean;
  
  appSettingsPages: AppSettingsPageKey[];
  
  settingsTabLabels: Record<string, string>;
  
  setAppSettingsPage: (page: AppSettingsPageKey) => void;
}

export function AppSettingsPageDots({
  appSettingsPage,
  expanded,
  appSettingsPages,
  settingsTabLabels,
  setAppSettingsPage,
}: AppSettingsPageDotsProps): ReactElement {
  const { t } = useTranslation();

  return (
    <SettingsPageNavigation
      activePage={appSettingsPage}
      expanded={expanded}
      pages={appSettingsPages}
      pageLabels={settingsTabLabels}
      navigationLabel={t('settings.app.pagination')}
      onSelectPage={setAppSettingsPage}
    />
  );
}
