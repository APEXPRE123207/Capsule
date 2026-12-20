

import { useState } from 'react';
import { type RunningWindowItem } from '../config/settingsTabConfig';

export function useSettingsBehavior() {
  const [expandLeaveIdle, setExpandLeaveIdle] = useState<boolean>(false);
  const [maxExpandLeaveIdle, setMaxExpandLeaveIdle] = useState<boolean>(false);
  const [clipboardUrlMonitorEnabled, setClipboardUrlMonitorEnabled] = useState<boolean>(true);
  const [clipboardUrlDetectMode, setClipboardUrlDetectMode] = useState<'https-only' | 'http-https' | 'domain-only'>('http-https');
  const [clipboardUrlBlacklist, setClipboardUrlBlacklist] = useState<string[]>([]);
  const [clipboardUrlSuppressInFavorites, setClipboardUrlSuppressInFavorites] = useState<boolean>(true);
  const [autostartMode, setAutostartMode] = useState<'disabled' | 'enabled' | 'high-priority'>('disabled');
  const [runningProcesses, setRunningProcesses] = useState<RunningWindowItem[]>([]);
  const [hideProcessList, setHideProcessList] = useState<string[]>([]);
  const [hideProcessFilter, setHideProcessFilter] = useState<string>('');
  const [hideProcessLoading, setHideProcessLoading] = useState(false);
  const [autoHideFullscreenWindows, setAutoHideFullscreenWindowsState] = useState<boolean>(false);
  const hideProcessKeyword = hideProcessFilter.trim().toLowerCase();

  const toggleHideProcess = (processName: string): void => {
    const key = processName.trim().toLowerCase();
    if (!key) return;

    setHideProcessList((prev) => {
      const exists = prev.some((name) => name.trim().toLowerCase() === key);
      const next = exists
        ? prev.filter((name) => name.trim().toLowerCase() !== key)
        : [...prev, processName];
      window.api.hideProcessListSet(next).catch(() => { });
      return next;
    });
  };

  const setAutoHideFullscreenWindows = (enabled: boolean): void => {
    setAutoHideFullscreenWindowsState(enabled);
    window.api.autoHideFullscreenWindowsSet(enabled).catch(() => { });
  };

  const refreshRunningProcesses = async (): Promise<void> => {
    setHideProcessLoading(true);
    try {
      const list = await window.api.getOpenWindowsWithIcons();
      setRunningProcesses(
        Array.isArray(list)
          ? list.filter((item): item is RunningWindowItem => Boolean(item && typeof item.title === 'string'))
          : []
      );
    } catch {
      setRunningProcesses([]);
    } finally {
      setHideProcessLoading(false);
    }
  };

  return {
    expandLeaveIdle,
    setExpandLeaveIdle,
    maxExpandLeaveIdle,
    setMaxExpandLeaveIdle,
    clipboardUrlMonitorEnabled,
    setClipboardUrlMonitorEnabled,
    clipboardUrlDetectMode,
    setClipboardUrlDetectMode,
    clipboardUrlBlacklist,
    setClipboardUrlBlacklist,
    clipboardUrlSuppressInFavorites,
    setClipboardUrlSuppressInFavorites,
    autostartMode,
    setAutostartMode,
    runningProcesses,
    setRunningProcesses,
    hideProcessList,
    setHideProcessList,
    hideProcessFilter,
    setHideProcessFilter,
    hideProcessLoading,
    setHideProcessLoading,
    autoHideFullscreenWindows,
    setAutoHideFullscreenWindowsState,
    hideProcessKeyword,
    toggleHideProcess,
    setAutoHideFullscreenWindows,
    refreshRunningProcesses,
  };
}
