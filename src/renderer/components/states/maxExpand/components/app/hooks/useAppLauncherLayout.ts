/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
 *     /eIsland
 *
      
 * Copyright (C) 2026 pyisland.com
 *
   [](    )
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavLayout } from '../../../hooks/useNavLayout';
import { MAXEXPAND_NAV_LAYOUT_STORE_KEY } from '../../setting/utils/settingsConfig';
import { getAppLauncherTabs, hideAppLauncherLayout, reorderAppLauncherLayout } from '../utils/appLauncherOrder';
import type { MaxExpandTab } from '../../../../../../store/types';
import type { MaxExpandNavLayoutConfig } from '../../setting/utils/settingsConfig';

export default function useAppLauncherLayout(): {
  tabs: MaxExpandTab[];
  ready: boolean;
  saving: boolean;
  saveFailed: boolean;
  moveApp: (source: MaxExpandTab, target: MaxExpandTab) => Promise<void>;
  hideApp: (tab: MaxExpandTab) => Promise<void>;
} {
  const { navLayoutConfig, navLayoutLoaded } = useNavLayout();
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [previewLayout, setPreviewLayout] = useState<MaxExpandNavLayoutConfig | null>(null);
  const latestLayoutRef = useRef(navLayoutConfig);
  const savedLayoutRef = useRef(navLayoutConfig);
  const pendingSaveRef = useRef<Promise<void> | null>(null);
  const mountedRef = useRef(true);
  const currentLayout = previewLayout ?? navLayoutConfig;

  const tabs = useMemo(() => navLayoutLoaded ? getAppLauncherTabs(currentLayout) : [], [currentLayout, navLayoutLoaded]);

  useEffect(() => {
    if (pendingSaveRef.current) return;
    latestLayoutRef.current = navLayoutConfig;
    savedLayoutRef.current = navLayoutConfig;
  }, [navLayoutConfig]);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const saveLayout = useCallback((updated: MaxExpandNavLayoutConfig): Promise<void> => {
    if (!navLayoutLoaded || updated === latestLayoutRef.current) return Promise.resolve();
    latestLayoutRef.current = updated;
    setPreviewLayout(updated);
    setSaving(true);
    setSaveFailed(false);
    window.dispatchEvent(new CustomEvent('maxexpand-nav-layout-changed', { detail: updated }));
    const previous = pendingSaveRef.current ?? Promise.resolve();
    const save = async (): Promise<void> => {
      await previous;
      let failed = false;
      try {
        const saved = await window.api.storeWrite(MAXEXPAND_NAV_LAYOUT_STORE_KEY, updated);
        if (!saved) throw new Error('Layout save failed');
        savedLayoutRef.current = updated;
      } catch {
        failed = true;
      } finally {

        if (latestLayoutRef.current === updated) {
          if (failed) {
            latestLayoutRef.current = savedLayoutRef.current;
            if (mountedRef.current) setSaveFailed(true);
          }
          pendingSaveRef.current = null;
          window.dispatchEvent(new CustomEvent('maxexpand-nav-layout-changed', { detail: latestLayoutRef.current }));
          if (mountedRef.current) {
            setPreviewLayout(null);
            setSaving(false);
          }
        }
      }
    };
    const pending = save();
    pendingSaveRef.current = pending;
    return pending;
  }, [navLayoutLoaded]);

  const moveApp = useCallback((source: MaxExpandTab, target: MaxExpandTab): Promise<void> => (
    saveLayout(reorderAppLauncherLayout(latestLayoutRef.current, source, target))
  ), [saveLayout]);
  const hideApp = useCallback((tab: MaxExpandTab): Promise<void> => (
    saveLayout(hideAppLauncherLayout(latestLayoutRef.current, tab))
  ), [saveLayout]);

  return { tabs, saving, saveFailed, moveApp, hideApp, ready: navLayoutLoaded };
}
