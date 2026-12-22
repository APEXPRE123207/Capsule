

/**
 * @file useSettingsSyncEffects.ts
       
 */

import { useEffect } from 'react';
import { normalizeUpdateSource } from '../../../../../config/dynamicIslandUpdateSource';
import { ISLAND_POSITION_LOCKED_STORE_KEY } from '../../../../../../../shared/storeKeys';
import {
  AUTO_HIDE_FULLSCREEN_WINDOWS_STORE_KEY,
  ISLAND_AUTO_DIM_DELAY_STORE_KEY,
  ISLAND_AUTO_DIM_ENABLED_STORE_KEY,
  ISLAND_BG_SYNC_SYSTEM_WALLPAPER_STORE_KEY,
  ISLAND_BG_VIDEO_FIT_STORE_KEY,
  ISLAND_BG_VIDEO_HW_DECODE_STORE_KEY,
  ISLAND_BG_VIDEO_LOOP_STORE_KEY,
  ISLAND_BG_VIDEO_MUTED_STORE_KEY,
  ISLAND_BG_VIDEO_RATE_STORE_KEY,
  ISLAND_BG_VIDEO_VOLUME_STORE_KEY,
  SETTINGS_OPEN_TAB_STORE_KEY,
  STANDALONE_WINDOW_MAC_CONTROLS_STORE_KEY,
  normalizeBgMediaConfig,
  resolveBgMediaPreviewUrl,
} from '../config/settingsTabConfig';
import type { useSettingsAppearance } from './useSettingsAppearance';
import type { useSettingsBehavior } from './useSettingsBehavior';
import type { useSettingsMusic } from './useSettingsMusic';
import type { useSettingsNavigation } from './useSettingsNavigation';
import type useUpdateSettingsState from './useUpdateSettingsState';

interface SettingsSyncEffectsOptions {
  setActiveTab: ReturnType<typeof useSettingsNavigation>['setActiveTab'];
  setAboutInitialPage: ReturnType<typeof useSettingsNavigation>['setAboutInitialPage'];
  setUserInitialProfilePage: ReturnType<typeof useSettingsNavigation>['setUserInitialProfilePage'];
  setAppSettingsPage: ReturnType<typeof useSettingsNavigation>['setAppSettingsPage'];
  setAppLanguage: ReturnType<typeof useSettingsAppearance>['setAppLanguage'];
  setStandaloneMacControls: ReturnType<typeof useSettingsAppearance>['setStandaloneMacControls'];
  setBgImageOpacity: ReturnType<typeof useSettingsAppearance>['setBgImageOpacity'];
  setBgImageBlur: ReturnType<typeof useSettingsAppearance>['setBgImageBlur'];
  setBgMedia: ReturnType<typeof useSettingsAppearance>['setBgMedia'];
  setBgMediaPreviewUrl: ReturnType<typeof useSettingsAppearance>['setBgMediaPreviewUrl'];
  setBgVideoFit: ReturnType<typeof useSettingsAppearance>['setBgVideoFit'];
  setBgVideoMuted: ReturnType<typeof useSettingsAppearance>['setBgVideoMuted'];
  setBgVideoLoop: ReturnType<typeof useSettingsAppearance>['setBgVideoLoop'];
  setBgVideoVolume: ReturnType<typeof useSettingsAppearance>['setBgVideoVolume'];
  setBgVideoRate: ReturnType<typeof useSettingsAppearance>['setBgVideoRate'];
  setBgVideoHwDecode: ReturnType<typeof useSettingsAppearance>['setBgVideoHwDecode'];
  setSyncDesktopWallpaperOnBackgroundChange: ReturnType<typeof useSettingsAppearance>['setSyncDesktopWallpaperOnBackgroundChange'];
  setIslandPositionLocked: ReturnType<typeof useSettingsAppearance>['setIslandPositionLocked'];
  setAutoDimEnabled: ReturnType<typeof useSettingsAppearance>['setAutoDimEnabled'];
  setAutoDimDelaySec: ReturnType<typeof useSettingsAppearance>['setAutoDimDelaySec'];
  setAutoHideFullscreenWindowsState: ReturnType<typeof useSettingsBehavior>['setAutoHideFullscreenWindowsState'];
  setWhitelist: ReturnType<typeof useSettingsMusic>['setWhitelist'];
  setLyricsKaraoke: ReturnType<typeof useSettingsMusic>['setLyricsKaraoke'];
  setUpdateSource: ReturnType<typeof useUpdateSettingsState>['setUpdateSource'];
}

export function useSettingsSyncEffects(options: SettingsSyncEffectsOptions): void {
  const {
    setActiveTab,
    setAboutInitialPage,
    setUserInitialProfilePage,
    setAppSettingsPage,
    setAppLanguage,
    setStandaloneMacControls,
    setBgImageOpacity,
    setBgImageBlur,
    setBgMedia,
    setBgMediaPreviewUrl,
    setBgVideoFit,
    setBgVideoMuted,
    setBgVideoLoop,
    setBgVideoVolume,
    setBgVideoRate,
    setBgVideoHwDecode,
    setSyncDesktopWallpaperOnBackgroundChange,
    setIslandPositionLocked,
    setAutoDimEnabled,
    setAutoDimDelaySec,
    setAutoHideFullscreenWindowsState,
    setWhitelist,
    setLyricsKaraoke,
    setUpdateSource,
  } = options;

  useEffect(() => {
    let cancelled = false;
    const applyOpenTabIntent = (value: unknown): void => {
      if (value === 'update') {
        setActiveTab('update');
      }
      if (value === 'mail') {
        setActiveTab('mail');
      }
      if (value === 'about-feedback') {
        setActiveTab('about');
        setAboutInitialPage('feedback');
      }
      if (value === 'user-orders') {
        setActiveTab('user');
        setUserInitialProfilePage('orders');
      }
      if (value === 'user-info') {
        setActiveTab('user');
        setUserInitialProfilePage('info');
      }
      if (value === 'ai') {
        setActiveTab('ai');
      }
      if (value === 'performance-monitor') {
        setActiveTab('app');
        setAppSettingsPage('performance-monitor');
      }
      if (value === 'expand-layout') {
        setActiveTab('app');
        setAppSettingsPage('expand-layout');
      }
      if (value) {
        window.api.storeWrite(SETTINGS_OPEN_TAB_STORE_KEY, null).catch(() => { });
      }
    };
    const handleLocalIntent = (e: Event): void => {
      const detail = (e as CustomEvent).detail;
      if (typeof detail === 'string' && detail) applyOpenTabIntent(detail);
    };
    window.addEventListener('settings-open-tab-intent', handleLocalIntent);
    const unsub = window.api.onSettingsChanged((channel: string, value: unknown) => {
      if (channel === `store:${SETTINGS_OPEN_TAB_STORE_KEY}`) {
        applyOpenTabIntent(value);
      }
      if (channel === 'i18n:language' && (value === 'zh-CN' || value === 'en-US' || value === 'zh-TW' || value === 'ja-JP')) {
        setAppLanguage(value);
      }
      if (channel === `store:${STANDALONE_WINDOW_MAC_CONTROLS_STORE_KEY}`) {
        if (typeof value === 'boolean') {
          setStandaloneMacControls(value);
        }
      }
      if (channel === 'store:island-bg-opacity') {
        const safe = typeof value === 'number' && Number.isFinite(value)
          ? Math.max(0, Math.min(100, Math.round(value)))
          : 30;
        setBgImageOpacity(safe);
      }
      if (channel === 'store:island-bg-blur') {
        const safe = typeof value === 'number' && Number.isFinite(value)
          ? Math.max(0, Math.min(20, Math.round(value)))
          : 0;
        setBgImageBlur(safe);
      }
      if (channel === 'store:island-bg-media') {
        const media = normalizeBgMediaConfig(value);
        if (!media) {
          setBgMedia(null);
          setBgMediaPreviewUrl(null);
          return;
        }
        resolveBgMediaPreviewUrl(media).then((previewUrl) => {
          if (cancelled) return;
          if (!previewUrl) {
            setBgMedia(null);
            setBgMediaPreviewUrl(null);
            return;
          }
          setBgMedia(media);
          setBgMediaPreviewUrl(previewUrl);
        }).catch(() => { });
      }
      if (channel === `store:${ISLAND_BG_VIDEO_FIT_STORE_KEY}`) {
        if (value === 'cover' || value === 'contain') {
          setBgVideoFit(value);
        }
      }
      if (channel === `store:${ISLAND_BG_VIDEO_MUTED_STORE_KEY}`) {
        if (typeof value === 'boolean') {
          setBgVideoMuted(value);
        }
      }
      if (channel === `store:${ISLAND_BG_VIDEO_LOOP_STORE_KEY}`) {
        if (typeof value === 'boolean') {
          setBgVideoLoop(value);
        }
      }
      if (channel === `store:${ISLAND_BG_VIDEO_VOLUME_STORE_KEY}`) {
        if (typeof value === 'number' && Number.isFinite(value)) {
          setBgVideoVolume(Math.max(0, Math.min(1, value)));
        }
      }
      if (channel === `store:${ISLAND_BG_VIDEO_RATE_STORE_KEY}`) {
        if (typeof value === 'number' && Number.isFinite(value)) {
          setBgVideoRate(Math.max(0.25, Math.min(3, value)));
        }
      }
      if (channel === `store:${ISLAND_BG_VIDEO_HW_DECODE_STORE_KEY}`) {
        if (typeof value === 'boolean') {
          setBgVideoHwDecode(value);
        }
      }
      if (channel === `store:${ISLAND_BG_SYNC_SYSTEM_WALLPAPER_STORE_KEY}`) {
        if (typeof value === 'boolean') {
          setSyncDesktopWallpaperOnBackgroundChange(value);
        }
      }
      if (channel === `store:${ISLAND_POSITION_LOCKED_STORE_KEY}`) {
        if (typeof value === 'boolean') setIslandPositionLocked(value);
      }
      if (channel === `store:${ISLAND_AUTO_DIM_ENABLED_STORE_KEY}`) {
        if (typeof value === 'boolean') setAutoDimEnabled(value);
      }
      if (channel === `store:${ISLAND_AUTO_DIM_DELAY_STORE_KEY}`) {
        if (typeof value === 'number' && Number.isFinite(value)) setAutoDimDelaySec(Math.max(1, Math.min(120, Math.round(value))));
      }
      if (channel === `store:${AUTO_HIDE_FULLSCREEN_WINDOWS_STORE_KEY}`) {
        setAutoHideFullscreenWindowsState(value === true);
      }
      if (channel === 'store:music-whitelist' && Array.isArray(value)) {
        setWhitelist(value);
      }
      if (channel === 'music:lyrics-karaoke' && typeof value === 'boolean') {
        setLyricsKaraoke(value);
      }
      if (channel === 'store:update-source' && typeof value === 'string' && value) {
        const nextSource = normalizeUpdateSource(value);
        setUpdateSource(nextSource);
      }
    });
    return () => {
      cancelled = true;
      unsub();
      window.removeEventListener('settings-open-tab-intent', handleLocalIntent);
    };
  }, []);
}
