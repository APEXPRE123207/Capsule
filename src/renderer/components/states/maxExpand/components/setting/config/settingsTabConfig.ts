

/**
 * @file settingsTabConfig.ts
       
 */

import type { UpdateSourceKey } from '../../../../../config/dynamicIslandUpdateSource';
import type { SettingsSidebarTabKey } from '../utils/settingsConfig';

export const CLIPBOARD_URL_SUPPRESS_IN_FAVORITES_KEY = 'clipboard-url-suppress-in-url-favorites';
export const LOCAL_ISLAND_BG_SYNC_EVENT = 'island-bg-local-sync';
export const ISLAND_BG_MEDIA_STORE_KEY = 'island-bg-media';
export const ISLAND_BG_IMAGE_STORE_KEY = 'island-bg-image';
export const ISLAND_BG_VIDEO_FIT_STORE_KEY = 'island-bg-video-fit';
export const ISLAND_BG_VIDEO_MUTED_STORE_KEY = 'island-bg-video-muted';
export const ISLAND_BG_VIDEO_LOOP_STORE_KEY = 'island-bg-video-loop';
export const ISLAND_BG_VIDEO_VOLUME_STORE_KEY = 'island-bg-video-volume';
export const ISLAND_BG_VIDEO_RATE_STORE_KEY = 'island-bg-video-rate';
export const ISLAND_BG_VIDEO_HW_DECODE_STORE_KEY = 'island-bg-video-hw-decode';
export const ISLAND_BG_SYNC_SYSTEM_WALLPAPER_STORE_KEY = 'island-bg-sync-system-wallpaper';
export const STANDALONE_WINDOW_MAC_CONTROLS_STORE_KEY = 'standalone-window-mac-controls';
export const ISLAND_DISPLAY_STORE_KEY = 'island-display-id';
export { UPDATE_SOURCE_STORE_KEY, UPDATE_AUTO_PROMPT_STORE_KEY } from '../../../../../config/dynamicIslandStorageKeys';
export { isProOnlyUpdateSource, getRoleFromToken } from '../../../../../config/dynamicIslandUpdateSource';
export type { UpdateSourceKey } from '../../../../../config/dynamicIslandUpdateSource';
export const WEATHER_ALERT_ENABLED_STORE_KEY = 'weather-alert-enabled';
export const MAIL_CONFIG_STORE_KEY = 'mail-account-config';
export const MAIL_ACCOUNTS_STORE_KEY = 'mail-accounts-config';
export const MAIL_FETCH_LIMIT_STORE_KEY = 'mail-fetch-limit';
export const SETTINGS_OPEN_TAB_STORE_KEY = 'settings-open-tab';
export const ISLAND_AUTO_DIM_ENABLED_STORE_KEY = 'island-auto-dim-enabled';
export const ISLAND_AUTO_DIM_DELAY_STORE_KEY = 'island-auto-dim-delay';
export const AUTO_HIDE_FULLSCREEN_WINDOWS_STORE_KEY = 'auto-hide-fullscreen-windows';
export const SCREENSHOT_TRANSLATE_SOURCE_LANG_STORE_KEY = 'screenshot-translate-source-lang';
export const SCREENSHOT_TRANSLATE_TARGET_LANG_STORE_KEY = 'screenshot-translate-target-lang';
export { SCREENSHOT_ENGINE_STORE_KEY, SCREENSHOT_OCR_ENGINE_STORE_KEY } from '../../../../../../../shared/storeKeys';
export const DEFAULT_AUTO_DIM_DELAY_SEC = 10;

export type SettingsOpenTabIntent = 'update' | 'about-feedback' | 'user-orders' | 'user-info' | 'ai' | 'mail' | 'performance-monitor' | 'expand-layout';

export type IslandBgMediaType = 'image' | 'video';

export interface IslandBgMediaConfig {
  type: IslandBgMediaType;
  source: string;
}

export interface MailAccountConfig {
  id: string;
  label: string;
  emailAddress: string;
  imapHost: string;
  imapPort: string;
  imapSecure: boolean;
  authUser: string;
  authSecret: string;
}

export interface RunningWindowItem {
  id: string;
  title: string;
  processName: string;
  processPath: string | null;
  processId: number | null;
  iconDataUrl: string | null;
}

export type PluginMarketPageKey = 'wallpaper' | 'contribution' | 'edit' | 'apps';
export type UpdateStatus = 'idle' | 'checking' | 'available' | 'downloading' | 'ready' | 'error' | 'latest';

export interface UpdateDownloadProgress {
  percent: number;
  transferred: number;
  total: number;
  bytesPerSecond: number;
}

export const PLUGIN_MARKET_PAGES: PluginMarketPageKey[] = ['wallpaper', 'apps', 'contribution', 'edit'];

export const UPDATE_SOURCES: { key: UpdateSourceKey; label: string; proOnly?: boolean }[] = [
  { key: 'cloudflare-r2', label: 'Cloudflare R2' },
  { key: 'esa-cdn', label: 'ESA CDN' },
  { key: 'tencent-cos', label: 'Tencent COS', proOnly: true },
  { key: 'aliyun-oss', label: 'Aliyun OSS', proOnly: true },
  { key: 'github', label: 'GitHub Releases' },
];

export function generateMailAccountId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function isDirectBgMediaUrl(source: string): boolean {
  return source.startsWith('data:')
    || source.startsWith('http://')
    || source.startsWith('https://')
    || source.startsWith('blob:')
    || source.startsWith('file:')
    || source.startsWith('/')
    || source.startsWith('./')
    || source.startsWith('../')
    || source.startsWith('assets/');
}

function toMediaUrl(path: string): string {
  const normalized = path.replace(/\\/g, '/');
  return `capsule-media://local/${encodeURIComponent(normalized)}`;
}

export function normalizeBgMediaConfig(value: unknown): IslandBgMediaConfig | null {
  if (typeof value === 'string') {
    const source = value.trim();
    return source ? { type: 'image', source } : null;
  }
  if (!value || typeof value !== 'object') return null;

  const candidate = value as { type?: unknown; source?: unknown; image?: unknown; url?: unknown };
  const sourceRaw = typeof candidate.source === 'string'
    ? candidate.source
    : typeof candidate.image === 'string'
      ? candidate.image
      : typeof candidate.url === 'string'
        ? candidate.url
        : null;
  if (!sourceRaw) return null;

  const source = sourceRaw.trim();
  if (!source) return null;

  if (candidate.type === 'video') {
    return { type: 'video', source };
  }
  return { type: 'image', source };
}

export async function resolveBgMediaPreviewUrl(media: IslandBgMediaConfig): Promise<string | null> {
  if (media.type === 'image') {
    if (isDirectBgMediaUrl(media.source)) return media.source;
    return window.api.loadWallpaperFile?.(media.source) ?? null;
  }
  if (isDirectBgMediaUrl(media.source)) return media.source;
  return toMediaUrl(media.source);
}

export function applyIslandOpacity(opacity: number): void {
  const safe = Math.max(10, Math.min(100, Math.round(opacity)));
  document.documentElement.style.setProperty('--island-opacity', String(safe));
}

export const HOVER_MUSIC_BG_STYLE_STORE_KEY = 'hover-music-bg-style';

export const SETTINGS_SIDEBAR_DEFAULT_TAB: SettingsSidebarTabKey = 'index';
