

import { useEffect } from 'react';
import { STANDALONE_WINDOW_MAC_CONTROLS_STORE_KEY } from '../config/settingsTabConfig';
import { EXPAND_NAV_LAYOUT_STORE_KEY, normalizeExpandNavLayoutConfig } from '../utils/settingsConfig';
import type { useSettingsAppearance } from './useSettingsAppearance';
import type { useSettingsNavigation } from './useSettingsNavigation';

interface SettingsPageEffectsOptions {
  activeTab: ReturnType<typeof useSettingsNavigation>['activeTab'];
  setUserInitialProfilePage: ReturnType<typeof useSettingsNavigation>['setUserInitialProfilePage'];
  setAboutInitialPage: ReturnType<typeof useSettingsNavigation>['setAboutInitialPage'];
  wallpaperDetailOpen: ReturnType<typeof useSettingsNavigation>['wallpaperDetailOpen'];
  pluginMarketNavigationExpanded: ReturnType<typeof useSettingsNavigation>['pluginMarketNavigationExpanded'];
  setWallpaperSearchExpanded: ReturnType<typeof useSettingsNavigation>['setWallpaperSearchExpanded'];
  setStandaloneMacControls: ReturnType<typeof useSettingsAppearance>['setStandaloneMacControls'];
  setExpandNavLayout: ReturnType<typeof useSettingsAppearance>['setExpandNavLayout'];
}

export function useSettingsPageEffects(options: SettingsPageEffectsOptions): void {
  const { activeTab, setUserInitialProfilePage, setAboutInitialPage, wallpaperDetailOpen, pluginMarketNavigationExpanded, setWallpaperSearchExpanded, setStandaloneMacControls, setExpandNavLayout } = options;

  useEffect(() => {
    if (activeTab !== 'user') {
      setUserInitialProfilePage('info');
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'about') {
      setAboutInitialPage('development');
    }
  }, [activeTab]);

  useEffect(() => {
    if (wallpaperDetailOpen && pluginMarketNavigationExpanded) {
      setWallpaperSearchExpanded(false);
    }
  }, [wallpaperDetailOpen, pluginMarketNavigationExpanded]);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(STANDALONE_WINDOW_MAC_CONTROLS_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (typeof value === 'boolean') {
        setStandaloneMacControls(value);
      }
    }).catch(() => { });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(EXPAND_NAV_LAYOUT_STORE_KEY).then((data) => {
      if (cancelled) return;
      setExpandNavLayout(normalizeExpandNavLayoutConfig(data));
    }).catch(() => { });
    return () => { cancelled = true; };
  }, []);
}
