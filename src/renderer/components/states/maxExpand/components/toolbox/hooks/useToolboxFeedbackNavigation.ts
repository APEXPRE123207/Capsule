

import { useShallow } from 'zustand/react/shallow';
import useIslandStore from '../../../../../../store/slices';

export function useToolboxFeedbackNavigation(): () => void {
  const { setMaxExpandTab } = useIslandStore(useShallow((store) => ({
    setMaxExpandTab: store.setMaxExpandTab,
  })));
  const handleSoftwareFeedbackNavigate = (): void => {
    setMaxExpandTab('settings');
    window.dispatchEvent(new CustomEvent('standalone-tab-switch', { detail: 'settings' }));
    window.dispatchEvent(new CustomEvent('settings-open-tab-intent', { detail: 'about-feedback' }));
  };
  return handleSoftwareFeedbackNavigate;
}
