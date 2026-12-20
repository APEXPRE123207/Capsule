

import { useTranslation } from 'react-i18next';
import { useToolboxFeedbackNavigation } from '../hooks/useToolboxFeedbackNavigation';
import { useToolboxNavigation } from '../hooks/useToolboxNavigation';
import { ToolboxPanel } from './ToolboxPanel';
import { ToolboxSidebar } from './ToolboxSidebar';
import type { ReactElement } from 'react';

export function ToolboxTab(): ReactElement {
  const { t, i18n } = useTranslation();
  const handleSoftwareFeedbackNavigate = useToolboxFeedbackNavigation();
  const navigation = useToolboxNavigation(t, i18n.language);
  return (
    <div className="max-expand-settings toolbox-tab-container">
      <div className="max-expand-settings-layout">
        <ToolboxSidebar t={t} navigation={navigation} />
        <ToolboxPanel t={t} navigation={navigation} onSoftwareFeedbackNavigate={handleSoftwareFeedbackNavigate} />
      </div>
    </div>
  );
}
