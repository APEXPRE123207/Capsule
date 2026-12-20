

import { useShallow } from 'zustand/react/shallow';
import useIslandStore from '../../../../../../store/slices';

export function useSettingsStore() {
  const { aiConfig, setAiConfig, fetchWeatherData, setNotification } = useIslandStore(useShallow((store) => ({
    aiConfig: store.aiConfig,
    setAiConfig: store.setAiConfig,
    fetchWeatherData: store.fetchWeatherData,
    setNotification: store.setNotification,
  })));

  const onAddWorkspace = async (): Promise<void> => {
    const dir = await window.api.pickLocalSearchDirectory();
    if (!dir) return;
    const current = Array.isArray(aiConfig.workspaces) ? aiConfig.workspaces : [];
    if (current.some((w) => w.toLowerCase() === dir.toLowerCase())) return;
    setAiConfig({ workspaces: [...current, dir] });
  };
  const onRemoveWorkspace = (idx: number): void => {
    const current = Array.isArray(aiConfig.workspaces) ? aiConfig.workspaces : [];
    setAiConfig({ workspaces: current.filter((_, i) => i !== idx) });
  };

  return {
    aiConfig,
    setAiConfig,
    fetchWeatherData,
    setNotification,
    onAddWorkspace,
    onRemoveWorkspace,
  };
}
