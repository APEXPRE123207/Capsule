

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SettingsPageNavigation } from '../../SettingsPageNavigation';

export type AboutSettingsPageKey = 'development' | 'feedback' | 'feedbackHistory';

interface AboutSettingsPageDotsProps {
  aboutPage: AboutSettingsPageKey;
  expanded: boolean;
  aboutPages: AboutSettingsPageKey[];
  pageLabels: Record<AboutSettingsPageKey, string>;
  setAboutPage: (page: AboutSettingsPageKey) => void;
}

export function AboutSettingsPageDots({
  aboutPage,
  expanded,
  aboutPages,
  pageLabels,
  setAboutPage,
}: AboutSettingsPageDotsProps): ReactElement {
  const { t } = useTranslation();

  return (
    <SettingsPageNavigation
      activePage={aboutPage}
      expanded={expanded}
      pages={aboutPages}
      pageLabels={pageLabels}
      navigationLabel={t('settings.about.pagination')}
      onSelectPage={setAboutPage}
    />
  );
}
