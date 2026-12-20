

import { useEffect } from 'react';
import { type RunningWindowItem } from '../config/settingsTabConfig';
import type { useSettingsBehavior } from './useSettingsBehavior';

interface SettingsBehaviorEffectsOptions {
  setHideProcessList: ReturnType<typeof useSettingsBehavior>['setHideProcessList'];
  setAutoHideFullscreenWindowsState: ReturnType<typeof useSettingsBehavior>['setAutoHideFullscreenWindowsState'];
  setRunningProcesses: ReturnType<typeof useSettingsBehavior>['setRunningProcesses'];
}

export function useSettingsBehaviorEffects(options: SettingsBehaviorEffectsOptions): void {
  const {
    setHideProcessList,
    setAutoHideFullscreenWindowsState,
    setRunningProcesses,
  } = options;

  useEffect(() => {
    let cancelled = false;
    window.api.hideProcessListGet().then((list) => {
      if (cancelled) return;
      if (Array.isArray(list)) setHideProcessList(list);
    }).catch(() => { });
    window.api.autoHideFullscreenWindowsGet().then((enabled) => {
      if (cancelled) return;
      setAutoHideFullscreenWindowsState(enabled === true);
    }).catch(() => { });
    window.api.getOpenWindowsWithIcons().then((list) => {
      if (cancelled) return;
      if (Array.isArray(list)) {
        setRunningProcesses(list.filter((item): item is RunningWindowItem => Boolean(item && typeof item.title === 'string')));
      }
    }).catch(() => { });
    return () => { cancelled = true; };
  }, []);
}
