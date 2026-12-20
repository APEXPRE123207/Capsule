

/**
 * @file settingsConfig.ts
       
 */

import type { OverviewLayoutConfig } from '../../../../expand/pages/OverviewTab';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import type { WeatherProvider, WeatherLocationPriority } from '../../../../../../store/utils/storage';

export const LYRICS_SOURCE_OPTIONS = [
  { value: 'auto', label: 'Auto (Follow Player)' },
  { value: 'netease-only', label: 'NetEase Cloud Music' },
  { value: 'qqmusic-only', label: 'QQ Music' },
  { value: 'kugou-only', label: 'Kugou Music' },
  { value: 'sodamusic-only', label: 'Soda Music' },
  { value: 'applemusic-only', label: 'Apple Music' },
  { value: 'spotify-only', label: 'Spotify' },
  { value: 'moekoe-only', label: 'MoeKoe' },
  { value: 'lrclib-only', label: 'LRCLIB' },
];

export const WEATHER_PROVIDER_OPTIONS: Array<{ value: WeatherProvider; label: string }> = [
  { value: 'open-meteo', label: 'Open-Meteo First' },
  { value: 'uapi', label: 'UAPI First' },
  { value: 'qweather-pro', label: 'QWeather First' },
];

export const WEATHER_LOCATION_PRIORITY_OPTIONS: Array<{ value: WeatherLocationPriority; label: string }> = [
  { value: 'ip', label: 'IP Location First' },
  { value: 'custom', label: 'Custom City First' },
];

export const SETTINGS_TABS = ['index', 'app', 'pluginMarket', 'network', 'mail', 'weather', 'music', 'ai', 'shortcut', 'user', 'update', 'about'] as const;
export type SettingsSidebarTabKey = (typeof SETTINGS_TABS)[number];
export type AppSettingsPageKey = 'layout-preview' | 'expand-layout' | 'maxexpand-layout' | 'album' | 'hide-process-list' | 'position' | 'theme' | 'language' | 'behavior' | 'animation' | 'url-parser' | 'clipboard-history' | 'alarm' | 'break-reminder' | 'autostart' | 'sound' | 'notification' | 'performance' | 'performance-monitor' | 'screenshot-settings';
export type WeatherSettingsPageKey = 'location' | 'provider';
export type MailSettingsPageKey = 'account' | 'imap' | 'preferences';
export type AiSettingsPageKey = 'general' | 'r1pxc' | 'ollama' | 'orb-style';
export type MusicSettingsPageKey = 'whitelist' | 'lyrics' | 'smtc' | 'providers';
export type MusicNavCardKey = 'music-whitelist' | 'music-lyrics' | 'music-smtc' | 'music-providers';
export type NetworkSettingsPageKey = 'timeout' | 'data-center';
export type UpdateSettingsPageKey = 'update-check' | 'info-sync';
export type SettingsTabLabelKey = SettingsSidebarTabKey | AppSettingsPageKey | AiSettingsPageKey | MusicNavCardKey | UpdateSettingsPageKey;

export const SETTINGS_TAB_LABELS: Record<SettingsTabLabelKey, string> = {
  index: 'Quick Navigation',
  app: 'Appearance & App',
  'layout-preview': 'Layout Preview',
  'expand-layout': 'Expanded Layout',
  'maxexpand-layout': 'Full View Layout',
  album: 'Album Settings',
  'hide-process-list': 'Auto-Hide Apps',
  position: 'Position',
  theme: 'Theme & Lights',
  language: 'Language',
  behavior: 'Behavior',
  animation: 'Animations',
  'url-parser': 'URL Parser',
  'clipboard-history': 'Clipboard History',
  alarm: 'Alarm',
  'break-reminder': 'Break Reminder',
  autostart: 'Utilities & Startup',
  sound: 'Sound',
  notification: 'Notifications',
  performance: 'Performance',
  'performance-monitor': 'System Monitor',
  'screenshot-settings': 'Screenshot & OCR',
  network: 'Network',
  mail: 'Mail',
  weather: 'Weather',
  music: 'Music & Lights',
  'music-whitelist': 'Player Whitelist',
  'music-lyrics': 'Lyrics Source',
  'music-smtc': 'SMTC Controls',
  'music-providers': 'Lyrics Providers',
  ai: 'AI',
  general: 'General',
  r1pxc: 'r1pxc',
  ollama: 'Ollama',
  'orb-style': 'Orb Style',
  shortcut: 'Shortcuts',
  user: 'Account',
  update: 'Updates',
  'update-check': 'Check Updates',
  'info-sync': 'Sync',
  pluginMarket: 'Wallpapers',
  about: 'About',
};

export const SETTINGS_TAB_DESCRIPTIONS: Record<Exclude<SettingsTabLabelKey, 'index'>, string> = {
  app: 'Appearance, layout, and behavior settings.',
  'layout-preview': 'Preview and choose widgets for the Expanded view.',
  'expand-layout': 'Customize page order and visibility in Expanded view.',
  'maxexpand-layout': 'Customize app launcher order and visibility.',
  album: 'Configure album carousel rotation and click actions.',
  'hide-process-list': 'Auto-hide the island for fullscreen apps and blocklisted windows.',
  position: 'Adjust display selection, lock position, and fine offset.',
  theme: 'Dark/light mode, opacity, wallpaper, fonts, and reactive music lights.',
  language: 'Application display language (English).',
  behavior: 'Hover/click expansion, mouse leave collapse, and shape mode.',
  animation: 'Spring physics, animation speed, and transition effects.',
  'url-parser': 'Clipboard URL detection and domain blocklist.',
  'clipboard-history': 'Clipboard history toggle, retention limit, and actions.',
  alarm: 'Alarm audio and snooze preferences.',
  'break-reminder': 'Periodic break reminders.',
  autostart: 'Startup, logs, and quick app controls.',
  sound: 'Global sound and audio output volume.',
  notification: 'Notification display and sound settings.',
  performance: 'Lazy loading and frame rate options.',
  'performance-monitor': 'Select CPU, GPU, disk targets and chart colors.',
  'screenshot-settings': 'Screenshot capture engine and OCR translation languages.',
  network: 'Request timeout and network behavior.',
  mail: 'IMAP mail settings.',
  weather: 'Weather location and provider priority.',
  music: 'Player whitelist, lyrics, SMTC, and reactive music lights.',
  'music-whitelist': 'Choose which media players connect to Capsule.',
  'music-lyrics': 'Lyrics provider, karaoke, offset calibration, and local clock.',
  'music-smtc': 'Windows System Media Transport Controls settings.',
  'music-providers': 'Configure lyrics lookup sources.',
  ai: 'AI configuration.',
  general: 'General settings.',
  r1pxc: 'Legacy configuration.',
  ollama: 'Legacy configuration.',
  'orb-style': 'Legacy configuration.',
  shortcut: 'Global hotkeys for hiding, media, capture, and clipboard.',
  user: 'Account settings.',
  update: 'Software updates.',
  'update-check': 'Check for updates.',
  'info-sync': 'Information sync.',
  pluginMarket: 'Wallpaper marketplace.',
  about: 'Version info and project links.',
};

export const SETTINGS_TAB_ICONS: Partial<Record<SettingsTabLabelKey, string>> = {
  'layout-preview': SvgIcon.LAYOUT,
  'expand-layout': SvgIcon.LAYOUT,
  'maxexpand-layout': SvgIcon.LAYOUT,
  album: SvgIcon.PHOTO_ALBUM,
  'hide-process-list': SvgIcon.TASK_MANAGER,
  position: SvgIcon.MOVE,
  network: SvgIcon.NETWORK,
  weather: SvgIcon.WEATHER,
  music: SvgIcon.LRC,
  'music-whitelist': SvgIcon.MUSIC,
  'music-lyrics': SvgIcon.LRC,
  'music-smtc': SvgIcon.SMTC,
  'music-providers': SvgIcon.LRC,
  shortcut: SvgIcon.SHORTCUT_KEY,
  update: SvgIcon.UPDATE_TIME,
  about: SvgIcon.ABOUT,
  user: SvgIcon.USER,
  theme: SvgIcon.THEME,
  language: SvgIcon.LANGUAGE,
  behavior: SvgIcon.INTERACTION,
  animation: SvgIcon.ANIMATION,
  'url-parser': SvgIcon.LINK,
  'clipboard-history': SvgIcon.COPY,
  alarm: SvgIcon.TIMER,
  'break-reminder': SvgIcon.BREAK,
  autostart: SvgIcon.CONTINUE,
  sound: SvgIcon.SOUND,
  notification: SvgIcon.NOTIFICATION,
  performance: SvgIcon.TASK_MANAGER,
  'performance-monitor': SvgIcon.TASK_MANAGER,
  'screenshot-settings': SvgIcon.SCREENSHOT,
  pluginMarket: SvgIcon.MARKET,
};

export const NETWORK_TIMEOUT_OPTIONS = [
  { label: '5 s', value: 5000 },
  { label: '10 s (Default)', value: 10000 },
  { label: '15 s', value: 15000 },
  { label: '20 s', value: 20000 },
  { label: '30 s', value: 30000 },
];

export const LAYOUT_STORE_KEY = 'overview-layout';
export const DEFAULT_LAYOUT: OverviewLayoutConfig = {
  left: 'shortcuts',
  right: 'todo',
  clockStyle: 'classic',
  gradientColors: {
    start: '#7be4ff',
    middle: '#8da8ff',
    end: '#ffd28a',
  },
};

export const MAXEXPAND_NAV_LAYOUT_STORE_KEY = 'maxexpand-nav-layout';
export const MAXEXPAND_APP_MODE_ENABLED_STORE_KEY = 'maxexpand-app-mode-enabled';
export const MAXEXPAND_APP_MODE_CHANGED_EVENT = 'maxexpand-app-mode-changed';

export const EXPAND_NAV_LAYOUT_STORE_KEY = 'expand-nav-layout';

export interface ExpandNavItem {
  id: string;
  visible: boolean;
}

export type ExpandNavLayoutConfig = ExpandNavItem[];

export const EXPAND_CONFIGURABLE_TABS: string[] = ['overview', 'song', 'tools', 'translation', 'performanceMonitor'];

export const EXPAND_ALWAYS_VISIBLE_TABS: Set<string> = new Set<string>(['overview']);

export const EXPAND_TAB_LABELS: Record<string, string> = {
  overview: 'Overview',
  song: 'Music & Lyrics',
  tools: 'Tools',
  translation: 'Translation',
  performanceMonitor: 'Performance',
};

export const DEFAULT_EXPAND_NAV_LAYOUT: ExpandNavLayoutConfig = EXPAND_CONFIGURABLE_TABS.map((id) => ({ id, visible: true }));

export function normalizeExpandNavLayoutConfig(raw: unknown): ExpandNavLayoutConfig {
  const defaults = DEFAULT_EXPAND_NAV_LAYOUT.map((item) => ({ ...item }));
  if (!Array.isArray(raw) || raw.length === 0) {
    return defaults;
  }

  const known = new Set(EXPAND_CONFIGURABLE_TABS);
  const ordered: ExpandNavLayoutConfig = [];
  const seen = new Set<string>();

  raw.forEach((item) => {
    if (!item || typeof item !== 'object') return;
    const candidate = item as { id?: unknown; visible?: unknown };
    if (typeof candidate.id !== 'string' || !known.has(candidate.id)) return;
    if (seen.has(candidate.id)) return;
    seen.add(candidate.id);
    ordered.push({
      id: candidate.id,
      visible: EXPAND_ALWAYS_VISIBLE_TABS.has(candidate.id) || candidate.visible !== false,
    });
  });

  if (ordered.length === 0) {
    return defaults;
  }

  EXPAND_CONFIGURABLE_TABS.forEach((id) => {
    if (!seen.has(id)) {
      ordered.push({ id, visible: true });
    }
  });

  return ordered;
}

export interface MaxExpandNavItem {
  id: string;
  visible: boolean;
}

export type MaxExpandNavLayoutConfig = MaxExpandNavItem[];

export const MAXEXPAND_CONFIGURABLE_TABS: string[] = ['song', 'album', 'urlFavorites', 'localFileSearch', 'clipboardHistory', 'calculator', 'toolbox', 'settings'];

export const MAXEXPAND_ALWAYS_VISIBLE_TABS: Set<string> = new Set<string>();

export const MAXEXPAND_TAB_LABELS: Record<string, string> = {
  song: 'Music & Lyrics',
  album: 'Album',
  urlFavorites: 'URL Favorites',
  localFileSearch: 'File Search',
  clipboardHistory: 'Clipboard',
  calculator: 'Calculator',
  toolbox: 'Toolbox',
  settings: 'Settings',
};

export const DEFAULT_MAXEXPAND_NAV_LAYOUT: MaxExpandNavLayoutConfig = MAXEXPAND_CONFIGURABLE_TABS.map((id) => ({ id, visible: true }));

export function normalizeMaxExpandNavLayoutConfig(raw: unknown): MaxExpandNavLayoutConfig {
  const defaults = DEFAULT_MAXEXPAND_NAV_LAYOUT.map((item) => ({ ...item }));
  if (!Array.isArray(raw) || raw.length === 0) {
    return defaults;
  }

  const known = new Set(MAXEXPAND_CONFIGURABLE_TABS);
  const ordered: MaxExpandNavLayoutConfig = [];
  const seen = new Set<string>();

  raw.forEach((item) => {
    if (!item || typeof item !== 'object') return;
    const candidate = item as { id?: unknown; visible?: unknown };
    if (typeof candidate.id !== 'string' || !known.has(candidate.id)) return;
    if (seen.has(candidate.id)) return;
    seen.add(candidate.id);
    ordered.push({
      id: candidate.id,
      visible: candidate.visible !== false,
    });
  });

  if (ordered.length === 0) {
    return defaults;
  }

  MAXEXPAND_CONFIGURABLE_TABS.forEach((id) => {
    if (!seen.has(id)) {
      ordered.push({ id, visible: true });
    }
  });

  return ordered;
}

export const APP_SETTINGS_PAGES: AppSettingsPageKey[] = ['layout-preview', 'expand-layout', 'maxexpand-layout', 'album', 'hide-process-list', 'position', 'theme', 'language', 'behavior', 'animation', 'url-parser', 'clipboard-history', 'alarm', 'break-reminder', 'autostart', 'sound', 'notification', 'performance', 'performance-monitor', 'screenshot-settings'];
export const WEATHER_SETTINGS_PAGES: WeatherSettingsPageKey[] = ['location', 'provider'];
export const WEATHER_SETTINGS_PAGE_LABELS: Record<WeatherSettingsPageKey, string> = {
  location: 'Location',
  provider: 'Providers',
};
export const MAIL_SETTINGS_PAGES: MailSettingsPageKey[] = ['account', 'imap', 'preferences'];
export const MAIL_SETTINGS_PAGE_LABELS: Record<MailSettingsPageKey, string> = {
  account: 'Account',
  imap: 'IMAP',
  preferences: 'Preferences',
};
export const AI_SETTINGS_PAGES: AiSettingsPageKey[] = ['general', 'r1pxc', 'ollama', 'orb-style'];
export const AI_SETTINGS_PAGE_LABELS: Record<AiSettingsPageKey, string> = {
  general: 'General',
  r1pxc: 'r1pxc',
  ollama: 'Ollama',
  'orb-style': 'Orb Style',
};
export const NETWORK_SETTINGS_PAGES: NetworkSettingsPageKey[] = ['timeout', 'data-center'];
export const NETWORK_SETTINGS_PAGE_LABELS: Record<NetworkSettingsPageKey, string> = {
  timeout: 'Timeout',
  'data-center': 'Data Center',
};
export const UPDATE_SETTINGS_PAGES: UpdateSettingsPageKey[] = ['update-check', 'info-sync'];
export const UPDATE_SETTINGS_PAGE_LABELS: Record<UpdateSettingsPageKey, string> = {
  'update-check': 'Updates',
  'info-sync': 'Sync',
};
export const MUSIC_SETTINGS_PAGES: MusicSettingsPageKey[] = ['whitelist', 'lyrics', 'smtc', 'providers'];
export const MUSIC_SETTINGS_PAGE_LABELS: Record<MusicSettingsPageKey, string> = {
  whitelist: 'Whitelist',
  lyrics: 'Lyrics',
  smtc: 'SMTC',
  providers: 'Providers',
};

export interface NavCardDef {
  id: string;
  label: string;
  desc: string;
  icon?: string;
  tab: SettingsSidebarTabKey;
  appPage?: AppSettingsPageKey;
  musicPage?: MusicSettingsPageKey;
  actionId?: string;
}

export const NAV_CARDS: NavCardDef[] = [
  { id: 'layout-preview', label: SETTINGS_TAB_LABELS['layout-preview'], desc: SETTINGS_TAB_DESCRIPTIONS['layout-preview'], icon: SETTINGS_TAB_ICONS['layout-preview'], tab: 'app', appPage: 'layout-preview' },
  { id: 'expand-layout', label: SETTINGS_TAB_LABELS['expand-layout'], desc: SETTINGS_TAB_DESCRIPTIONS['expand-layout'], icon: SETTINGS_TAB_ICONS['expand-layout'], tab: 'app', appPage: 'expand-layout' },
  { id: 'maxexpand-layout', label: SETTINGS_TAB_LABELS['maxexpand-layout'], desc: SETTINGS_TAB_DESCRIPTIONS['maxexpand-layout'], icon: SETTINGS_TAB_ICONS['maxexpand-layout'], tab: 'app', appPage: 'maxexpand-layout' },
  { id: 'album', label: SETTINGS_TAB_LABELS.album, desc: SETTINGS_TAB_DESCRIPTIONS.album, icon: SETTINGS_TAB_ICONS.album, tab: 'app', appPage: 'album' },
  { id: 'hide-process-list', label: SETTINGS_TAB_LABELS['hide-process-list'], desc: SETTINGS_TAB_DESCRIPTIONS['hide-process-list'], icon: SETTINGS_TAB_ICONS['hide-process-list'], tab: 'app', appPage: 'hide-process-list' },
  { id: 'position', label: SETTINGS_TAB_LABELS.position, desc: SETTINGS_TAB_DESCRIPTIONS.position, icon: SETTINGS_TAB_ICONS.position, tab: 'app', appPage: 'position' },
  { id: 'theme', label: SETTINGS_TAB_LABELS.theme, desc: SETTINGS_TAB_DESCRIPTIONS.theme, icon: SETTINGS_TAB_ICONS.theme, tab: 'app', appPage: 'theme' },
  { id: 'language', label: SETTINGS_TAB_LABELS.language, desc: SETTINGS_TAB_DESCRIPTIONS.language, icon: SETTINGS_TAB_ICONS.language, tab: 'app', appPage: 'language' },
  { id: 'behavior', label: SETTINGS_TAB_LABELS.behavior, desc: SETTINGS_TAB_DESCRIPTIONS.behavior, icon: SETTINGS_TAB_ICONS.behavior, tab: 'app', appPage: 'behavior' },
  { id: 'animation', label: SETTINGS_TAB_LABELS.animation, desc: SETTINGS_TAB_DESCRIPTIONS.animation, icon: SETTINGS_TAB_ICONS.animation, tab: 'app', appPage: 'animation' },
  { id: 'url-parser', label: SETTINGS_TAB_LABELS['url-parser'], desc: SETTINGS_TAB_DESCRIPTIONS['url-parser'], icon: SETTINGS_TAB_ICONS['url-parser'], tab: 'app', appPage: 'url-parser' },
  { id: 'clipboard-history', label: SETTINGS_TAB_LABELS['clipboard-history'], desc: SETTINGS_TAB_DESCRIPTIONS['clipboard-history'], icon: SETTINGS_TAB_ICONS['clipboard-history'], tab: 'app', appPage: 'clipboard-history' },
  { id: 'autostart', label: SETTINGS_TAB_LABELS.autostart, desc: SETTINGS_TAB_DESCRIPTIONS.autostart, icon: SETTINGS_TAB_ICONS.autostart, tab: 'app', appPage: 'autostart' },
  { id: 'sound', label: SETTINGS_TAB_LABELS.sound, desc: SETTINGS_TAB_DESCRIPTIONS.sound, icon: SETTINGS_TAB_ICONS.sound, tab: 'app', appPage: 'sound' },
  { id: 'notification', label: SETTINGS_TAB_LABELS.notification, desc: SETTINGS_TAB_DESCRIPTIONS.notification, icon: SETTINGS_TAB_ICONS.notification, tab: 'app', appPage: 'notification' },
  { id: 'performance', label: SETTINGS_TAB_LABELS.performance, desc: SETTINGS_TAB_DESCRIPTIONS.performance, icon: SETTINGS_TAB_ICONS.performance, tab: 'app', appPage: 'performance' },
  { id: 'performance-monitor', label: SETTINGS_TAB_LABELS['performance-monitor'], desc: SETTINGS_TAB_DESCRIPTIONS['performance-monitor'], icon: SETTINGS_TAB_ICONS['performance-monitor'], tab: 'app', appPage: 'performance-monitor' },
  { id: 'screenshot-settings', label: SETTINGS_TAB_LABELS['screenshot-settings'], desc: SETTINGS_TAB_DESCRIPTIONS['screenshot-settings'], icon: SETTINGS_TAB_ICONS['screenshot-settings'], tab: 'app', appPage: 'screenshot-settings' },
  { id: 'network', label: SETTINGS_TAB_LABELS.network, desc: SETTINGS_TAB_DESCRIPTIONS.network, icon: SETTINGS_TAB_ICONS.network, tab: 'network' },
  { id: 'weather', label: SETTINGS_TAB_LABELS.weather, desc: SETTINGS_TAB_DESCRIPTIONS.weather, icon: SETTINGS_TAB_ICONS.weather, tab: 'weather' },
  { id: 'shortcut', label: SETTINGS_TAB_LABELS.shortcut, desc: SETTINGS_TAB_DESCRIPTIONS.shortcut, icon: SETTINGS_TAB_ICONS.shortcut, tab: 'shortcut' },
  { id: 'about', label: SETTINGS_TAB_LABELS.about, desc: SETTINGS_TAB_DESCRIPTIONS.about, icon: SETTINGS_TAB_ICONS.about, tab: 'about' },
  { id: 'music-whitelist', label: SETTINGS_TAB_LABELS['music-whitelist'], desc: SETTINGS_TAB_DESCRIPTIONS['music-whitelist'], icon: SETTINGS_TAB_ICONS['music-whitelist'], tab: 'music', musicPage: 'whitelist' },
  { id: 'music-lyrics', label: SETTINGS_TAB_LABELS['music-lyrics'], desc: SETTINGS_TAB_DESCRIPTIONS['music-lyrics'], icon: SETTINGS_TAB_ICONS['music-lyrics'], tab: 'music', musicPage: 'lyrics' },
  { id: 'music-smtc', label: SETTINGS_TAB_LABELS['music-smtc'], desc: SETTINGS_TAB_DESCRIPTIONS['music-smtc'], icon: SETTINGS_TAB_ICONS['music-smtc'], tab: 'music', musicPage: 'smtc' },
  { id: 'music-providers', label: SETTINGS_TAB_LABELS['music-providers'], desc: SETTINGS_TAB_DESCRIPTIONS['music-providers'], icon: SETTINGS_TAB_ICONS['music-providers'], tab: 'music', musicPage: 'providers' },
];

export const DEFAULT_NAV_ORDER: string[] = NAV_CARDS.map((c) => c.id);
export const NAV_CARDS_MAP = new Map(NAV_CARDS.map((c) => [c.id, c]));

export interface SearchableSettingItem {
  label: string;
  desc: string;
  labelKey?: string;
  descKey?: string;
  tab: SettingsSidebarTabKey;
  appPage?: AppSettingsPageKey;
  musicPage?: MusicSettingsPageKey;
  aiPage?: AiSettingsPageKey;
  networkPage?: NetworkSettingsPageKey;
  actionId?: string;
}

export const SEARCHABLE_SETTINGS: SearchableSettingItem[] = [

  { label: 'Overview Layout Preview', desc: 'Live preview of the Expand-state island with the chosen widgets.', labelKey: 'settings.app.layout.previewTitle', descKey: 'settings.app.layout.previewHint', tab: 'app', appPage: 'layout-preview' },
  { label: 'Widget Slots', desc: 'Pick the widget for each side. Changes are saved automatically.', labelKey: 'settings.app.layout.widgetPickerTitle', descKey: 'settings.app.layout.widgetPickerHint', tab: 'app', appPage: 'layout-preview' },
  { label: 'Performance Monitor', desc: 'Pick the widget for each side. Changes are saved automatically.', labelKey: 'settings.app.layout.widgetNames.performanceMonitor', descKey: 'settings.app.layout.widgetPickerHint', tab: 'app', appPage: 'layout-preview' },
  { label: 'Center Clock Style', desc: 'Choose the center clock style in Overview. Changes are saved automatically.', labelKey: 'settings.app.layout.clockStyleTitle', descKey: 'settings.app.layout.clockStyleHint', tab: 'app', appPage: 'layout-preview' },
  { label: 'Gradient Color Editor', desc: 'Pick one base color to auto-generate the gradient clock text.', labelKey: 'settings.app.layout.gradientEditorTitle', descKey: 'settings.app.layout.gradientEditorHint', tab: 'app', appPage: 'layout-preview' },
  { label: 'Hover Music Background Style', desc: 'Preview and select the background wave effect style for the Hover state song interface.', labelKey: 'settings.app.layout.musicBgTitle', descKey: 'settings.app.layout.musicBgHint', tab: 'app', appPage: 'layout-preview' },

  { label: 'Expand Navigation Preview', desc: 'Preview bottom navigation order in Expand state. Dimmed items are hidden.', labelKey: 'settings.app.expandLayout.previewTitle', descKey: 'settings.app.expandLayout.previewHint', tab: 'app', appPage: 'expand-layout' },
  { label: 'Page Order & Visibility (Expand)', desc: 'Drag to reorder Expand pages and use the toggle to show/hide them.', labelKey: 'settings.app.expandLayout.orderTitle', descKey: 'settings.app.expandLayout.orderHintStatic', tab: 'app', appPage: 'expand-layout' },

  { label: 'Enable App Mode', desc: 'Open any app from the launcher and return with the button on the right. App order follows the page order below. Hold and drag icons to reorder and save locally. The launcher always shows all apps.', labelKey: 'settings.app.maxExpandLayout.appModeTitle', descKey: 'settings.app.maxExpandLayout.appModeHint', tab: 'app', appPage: 'maxexpand-layout' },
  { label: 'MaxExpand Navigation Preview', desc: 'Preview the bottom navigation order. Dimmed items are hidden.', labelKey: 'settings.app.maxExpandLayout.previewTitle', descKey: 'settings.app.maxExpandLayout.previewHint', tab: 'app', appPage: 'maxexpand-layout' },
  { label: 'Page Order & Visibility', desc: 'Drag to reorder pages and use the toggle to show/hide them.', labelKey: 'settings.app.maxExpandLayout.orderTitle', descKey: 'settings.app.maxExpandLayout.orderHintStatic', tab: 'app', appPage: 'maxexpand-layout' },

  { label: 'Album Carousel Mode', desc: 'Configure overview album card order, interval, media filter, and click behavior', labelKey: 'settings.app.album.carouselTitle', descKey: 'settings.app.album.carouselHint', tab: 'app', appPage: 'album' },
  { label: 'Media filter', desc: 'Choose which media types are included in overview album card rotation', labelKey: 'settings.app.album.filterLabel', descKey: 'settings.app.album.filterHint', tab: 'app', appPage: 'album' },
  { label: 'Card click behavior', desc: 'Configure what happens when clicking the overview album card', labelKey: 'settings.app.album.clickBehaviorLabel', descKey: 'settings.app.album.clickBehaviorHint', tab: 'app', appPage: 'album' },
  { label: 'Autoplay & Video Behavior', desc: 'Only affects the overview album carousel card, not the album main page.', labelKey: 'settings.app.album.playbackTitle', descKey: 'settings.app.album.playbackHint', tab: 'app', appPage: 'album' },

  { label: 'Auto Hide in Fullscreen', desc: 'Automatically hide Dynamic Island when any window enters fullscreen, then show it again after fullscreen exits.', labelKey: 'settings.app.hideProcess.fullscreenTitle', descKey: 'settings.app.hideProcess.fullscreenHint', tab: 'app', appPage: 'hide-process-list' },
  { label: 'Hidden Window Management', desc: 'When blacklisted process windows are focused, Dynamic Island hides automatically.', labelKey: 'settings.app.hideProcess.title', descKey: 'settings.app.hideProcess.hint', tab: 'app', appPage: 'hide-process-list' },
  { label: 'Currently Running Windows', desc: 'Click a row to add/remove from the blacklist. Search by process name is supported.', labelKey: 'settings.app.hideProcess.runningTitle', descKey: 'settings.app.hideProcess.runningHint', tab: 'app', appPage: 'hide-process-list' },

  { label: 'Lock Dynamic Island Position', desc: 'When enabled, mouse dragging is disabled only in pill mode. Position calibration remains available.', labelKey: 'settings.app.position.lockTitle', descKey: 'settings.app.position.lockHint', tab: 'app', appPage: 'position' },
  { label: 'Display Selection', desc: 'Choose which monitor shows Dynamic Island in multi-display setups. Takes effect after restart.', labelKey: 'settings.app.position.displayTitle', descKey: 'settings.app.position.displayHint', tab: 'app', appPage: 'position' },
  { label: 'Quick Nudge', desc: 'Each click moves the island by 10px and saves automatically.', labelKey: 'settings.app.position.quickAdjustTitle', descKey: 'settings.app.position.quickAdjustHint', tab: 'app', appPage: 'position' },
  { label: 'Precise Offset', desc: 'Enter horizontal / vertical offset (px). Press Enter or click Apply to commit.', labelKey: 'settings.app.position.preciseTitle', descKey: 'settings.app.position.preciseHint', tab: 'app', appPage: 'position' },

  { label: 'Theme Mode', desc: 'Switch dark/light/system themes', labelKey: 'settings.app.theme.title', descKey: 'settings.app.theme.hint', tab: 'app', appPage: 'theme' },
  { label: 'Standalone Window Controls Style', desc: 'When enabled, the top-right controls in standalone window use macOS-style traffic-light dots', labelKey: 'settings.app.theme.windowControlsTitle', descKey: 'settings.app.theme.windowControlsHint', tab: 'app', appPage: 'theme' },
  { label: 'Wallpaper Background', desc: 'Pick a built-in wallpaper, or import a local image / video as the island background', labelKey: 'settings.app.theme.bgCardTitle', descKey: 'settings.app.theme.bgCardSubtitle', tab: 'app', appPage: 'theme' },
  { label: 'Background Display Effect', desc: 'Tune the background opacity and blur', labelKey: 'settings.app.theme.effectCardTitle', descKey: 'settings.app.theme.effectCardSubtitle', tab: 'app', appPage: 'theme' },
  { label: 'Video Playback', desc: 'Fit mode, audio and playback control for the background video', labelKey: 'settings.app.theme.videoCardTitle', descKey: 'settings.app.theme.videoCardSubtitle', tab: 'app', appPage: 'theme' },
  { label: 'Island Opacity', desc: 'Lower value = more transparent (10% - 100%)', labelKey: 'settings.app.theme.islandOpacityTitle', descKey: 'settings.app.theme.islandOpacityHint', tab: 'app', appPage: 'theme' },
  { label: 'Music Light Effects', desc: 'Choose which light effects react to your music while playing.', labelKey: 'settings.app.theme.musicOuterGlowTitle', descKey: 'settings.app.theme.musicOuterGlowHint', tab: 'app', appPage: 'theme' },
  { label: 'Border Bars & Bass Glow', desc: 'Audio-reactive border visualizer bars and color mode in Music settings.', tab: 'music', musicPage: 'lyrics' },
  { label: 'Corner style', desc: 'Choose the current rounded corners or concave top corners. Concave corners apply only to the notch shape.', labelKey: 'settings.app.theme.cornerStyleTitle', descKey: 'settings.app.theme.cornerStyleHint', tab: 'app', appPage: 'theme' },
  { label: 'UI Font', desc: 'Choose the font for the island interface', labelKey: 'settings.app.theme.uiFontTitle', descKey: 'settings.app.theme.uiFontHint', tab: 'app', appPage: 'theme' },
  { label: 'Lyrics Font', desc: 'Choose the font for lyrics display', labelKey: 'settings.app.theme.lyricsFontTitle', descKey: 'settings.app.theme.lyricsFontHint', tab: 'app', appPage: 'theme' },

  { label: 'Display Language', desc: 'Changes apply immediately to localized UI text', labelKey: 'settings.language.title', descKey: 'settings.language.hint', tab: 'app', appPage: 'language' },

  {
    label: 'Island Shape', desc: 'Switch the island\'s appearance: Notch pins to the top of the screen, Pill is an oval floating shape's appearance: Notch pins to the top of the screen, Pill is an oval floating shape', labelKey: 'settings.app.behavior.shapeModeTitle', descKey: 'settings.app.behavior.shapeModeHint', tab: 'app', appPage: 'behavior' },
  { label: 'Auto collapse on mouse leave', desc: 'Collapse when cursor leaves island area', labelKey: 'settings.app.behavior.mouseLeaveTitle', descKey: 'settings.app.behavior.mouseLeaveHint', tab: 'app', appPage: 'behavior' },
  { label: 'Click to expand from idle', desc: 'When enabled, hovering over Dynamic Island will not auto-expand. Click to expand instead; later interactions stay the same.', labelKey: 'settings.app.behavior.idleClickExpandTitle', descKey: 'settings.app.behavior.idleClickExpandHint', tab: 'app', appPage: 'behavior' },
  { label: 'Show startup animation', desc: 'When enabled, the startup animation is shown every time the app starts. When disabled, it is skipped.', labelKey: 'settings.app.animation.startupAnimationTitle', descKey: 'settings.app.animation.startupAnimationHint', tab: 'app', appPage: 'animation' },
  { label: 'Standalone Window Mode', desc: 'When enabled, Todo, Countdown, and Settings open in a standalone window instead of inside the Dynamic Island', labelKey: 'settings.app.behavior.windowModeTitle', descKey: 'settings.app.behavior.windowModeHint', tab: 'app', appPage: 'behavior' },
  { label: 'Hover screenshot button mode', desc: 'Configure hover screenshot button to trigger area screenshot or display screenshot', labelKey: 'settings.app.behavior.hoverScreenshotModeTitle', descKey: 'settings.app.behavior.hoverScreenshotModeHint', tab: 'app', appPage: 'behavior' },

  { label: 'Spring Animation', desc: 'Disable to reduce bounce and make transitions smoother', labelKey: 'settings.app.animation.springTitle', descKey: 'settings.app.animation.springHint', tab: 'app', appPage: 'animation' },
  { label: 'Island Animation Speed', desc: 'Control the transition speed when the island switches states', labelKey: 'settings.app.animation.animSpeedTitle', descKey: 'settings.app.animation.animSpeedHint', tab: 'app', appPage: 'animation' },
  { label: 'Expand Tab Switch Animation', desc: 'Enable slide transition when switching pages in Expand mode', labelKey: 'settings.app.animation.expandTabSwitchTitle', descKey: 'settings.app.animation.expandTabSwitchHint', tab: 'app', appPage: 'animation' },
  { label: 'MaxExpand Tab Switch Animation', desc: 'Enable slide transition when switching pages in MaxExpand mode', labelKey: 'settings.app.animation.maxExpandTabSwitchTitle', descKey: 'settings.app.animation.maxExpandTabSwitchHint', tab: 'app', appPage: 'animation' },
  { label: 'Splash background color', desc: 'Customize the background color of the splash screen', labelKey: 'settings.app.animation.splashBgColorTitle', descKey: 'settings.app.animation.splashBgColorHint', tab: 'app', appPage: 'animation' },

  { label: 'Clipboard URL Monitor', desc: 'Show prompt when URL is detected in clipboard', labelKey: 'settings.app.urlParser.title', descKey: 'settings.app.urlParser.hint', tab: 'app', appPage: 'url-parser' },
  { label: 'Detection mode', desc: 'Choose what is treated as a URL, and optionally silence prompts while the favorites view is open.', labelKey: 'settings.app.urlParser.detectModes', descKey: 'settings.app.urlParser.detectModesHint', tab: 'app', appPage: 'url-parser' },
  { label: 'URL Blacklist (by domain)', desc: 'Blocked domains are filtered from notifications', labelKey: 'settings.app.urlParser.blacklistTitle', descKey: 'settings.app.urlParser.blacklistHint', tab: 'app', appPage: 'url-parser' },

  { label: 'History Recording', desc: 'When disabled, no new clipboard records are added, while existing records are kept.', labelKey: 'settings.clipboardHistory.enabled.title', descKey: 'settings.clipboardHistory.enabled.hint', tab: 'app', appPage: 'clipboard-history' },
  { label: 'Max Records', desc: 'New records are stored using this rolling limit.', labelKey: 'settings.clipboardHistory.limit.title', descKey: 'settings.clipboardHistory.limit.hint', tab: 'app', appPage: 'clipboard-history' },
  { label: 'Auto Exit After Copy', desc: 'Automatically exits max expand after copying a history item; returns to lyrics view when music is playing, otherwise to idle.', labelKey: 'settings.clipboardHistory.exitMaxExpandOnCopy.title', descKey: 'settings.clipboardHistory.exitMaxExpandOnCopy.hint', tab: 'app', appPage: 'clipboard-history' },
  { label: 'Data Management', desc: 'You can clear all saved clipboard history at once.', labelKey: 'settings.clipboardHistory.actions.title', descKey: 'settings.clipboardHistory.actions.hint', tab: 'app', appPage: 'clipboard-history' },

  { label: 'Alarm Sound', desc: 'Play a sound effect when the alarm goes off.', labelKey: 'settings.alarm.sound.title', descKey: 'settings.alarm.sound.hint', tab: 'app', appPage: 'alarm' },
  { label: 'System Notification', desc: 'Send a system notification when the alarm triggers.', labelKey: 'settings.alarm.notification.title', descKey: 'settings.alarm.notification.hint', tab: 'app', appPage: 'alarm' },
  { label: 'Snooze Duration', desc: 'Minutes to wait before re-alerting after snooze.', labelKey: 'settings.alarm.snooze.title', descKey: 'settings.alarm.snooze.hint', tab: 'app', appPage: 'alarm' },
  { label: 'Auto Dismiss', desc: 'Automatically dismiss the alarm after a set number of minutes. Choose \'Never\' to require manual dismissal.'Never\' to require manual dismissal.', labelKey: 'settings.alarm.autoDismiss.title', descKey: 'settings.alarm.autoDismiss.hint', tab: 'app', appPage: 'alarm' },

  { label: 'Reminders', desc: 'When enabled, a break reminder notification will appear at the set interval.', labelKey: 'settings.breakReminder.listTitle', descKey: 'settings.breakReminder.listHint', tab: 'app', appPage: 'break-reminder' },

  { label: 'Utilities', desc: 'Common app actions and log tools', labelKey: 'settings.labels.autostart', descKey: 'settings.app.autostart.toolsHint', tab: 'app', appPage: 'autostart' },
  { label: 'Auto Start', desc: 'Configure startup behavior on system login', labelKey: 'settings.app.autostart.title', descKey: 'settings.app.autostart.hint', tab: 'app', appPage: 'autostart' },

  { label: 'Global Volume', desc: 'Controls the overall output for alarms and effects.', labelKey: 'settings.sound.global.title', descKey: 'settings.sound.global.hint', tab: 'app', appPage: 'sound' },
  { label: 'Alarm Volume', desc: 'Only affects alarm ringing and ringtone preview volume.', labelKey: 'settings.sound.alarmVolume.title', descKey: 'settings.sound.alarmVolume.hint', tab: 'app', appPage: 'sound' },
  { label: 'Effect Volume', desc: 'Affects STT trigger sound and Mokugyo strike sound.', labelKey: 'settings.sound.effectVolume.title', descKey: 'settings.sound.effectVolume.hint', tab: 'app', appPage: 'sound' },

  { label: 'Notification Settings', desc: 'Configure Dynamic Island notification alerts and display behavior.', labelKey: 'settings.notification.pageTitle', descKey: 'settings.notification.pageHint', tab: 'app', appPage: 'notification' },
  { label: 'Notification Sound', desc: 'Play a one-shot sound when a notification is triggered.', labelKey: 'settings.notification.sound.title', descKey: 'settings.notification.sound.hint', tab: 'app', appPage: 'notification' },

  { label: 'Screenshot Engine', desc: 'Windows uses native capture by default and falls back to compatibility mode if capture fails.', labelKey: 'settings.app.screenshotSettings.engineTitle', descKey: 'settings.app.screenshotSettings.engineHint', tab: 'app', appPage: 'screenshot-settings' },
  { label: 'Screenshot Translation Language', desc: 'Configure source and target languages for screenshot translation.', labelKey: 'settings.app.screenshotSettings.translateTitle', descKey: 'settings.app.screenshotSettings.translateHint', tab: 'app', appPage: 'screenshot-settings' },
  { label: 'Performance Settings', desc: 'Performance-related configuration.', labelKey: 'settings.app.performance.title', descKey: 'settings.app.performance.hint', tab: 'app', appPage: 'performance' },
  { label: 'Enable Performance Mode', desc: 'When enabled, MaxExpand lazily loads pages on first entry to reduce initial switching lag. When disabled, it uses the previous eager loading behavior.', labelKey: 'settings.app.performance.modeTitle', descKey: 'settings.app.performance.modeHint', tab: 'app', appPage: 'performance' },
  { label: 'Disable Frame Rate Limit', desc: 'When enabled, removes the Chromium frame rate cap. Suitable for high refresh rate displays. Requires app restart to take effect.', labelKey: 'settings.app.performance.frameRateLimitTitle', descKey: 'settings.app.performance.frameRateLimitHint', tab: 'app', appPage: 'performance' },

  { label: 'Performance Monitor', desc: 'Configure performance monitor display and hardware status.', labelKey: 'settings.app.performanceMonitor.title', descKey: 'settings.app.performanceMonitor.hint', tab: 'app', appPage: 'performance-monitor' },
  { label: 'Monitored Hardware', desc: 'Choose which CPU, GPU, and disk targets the performance monitor charts should read.', labelKey: 'settings.app.performanceMonitor.hardwareTitle', descKey: 'settings.app.performanceMonitor.hardwareHint', tab: 'app', appPage: 'performance-monitor' },
  { label: 'Chart Colors', desc: 'Adjust CPU, GPU, memory, and disk chart colors in the Expand performance monitor.', labelKey: 'settings.app.performanceMonitor.colorsTitle', descKey: 'settings.app.performanceMonitor.colorsHint', tab: 'app', appPage: 'performance-monitor' },

  { label: 'Request Timeout', desc: 'Set the maximum wait time for network requests', labelKey: 'settings.network.timeout.title', descKey: 'settings.network.timeout.hint', tab: 'network', networkPage: 'timeout' },

  { label: 'Static Asset Node', desc: 'All users default to R2, and can choose R2/COS/OSS.', labelKey: 'settings.network.staticAssetNode.title', descKey: 'settings.network.staticAssetNode.hint', tab: 'network', networkPage: 'data-center' },
  { label: 'Update Source', desc: 'Choose the download source for app patches, different sources have varying speeds across regions', labelKey: 'settings.network.updateSource.title', descKey: 'settings.network.updateSource.hint', tab: 'network', networkPage: 'data-center' },

  { label: 'Location Priority', desc: 'Prefer IP-based auto location or custom location', labelKey: 'settings.weather.locationPriority.title', descKey: 'settings.weather.locationPriority.hint', tab: 'weather' },
  { label: 'Custom City', desc: 'Only used when \'Custom Location First\' is active. Test before saving; Chinese / Pinyin / English are supported.'Custom Location First\' is active. Test before saving; Chinese / Pinyin / English are supported.', labelKey: 'settings.weather.customCityTitle', descKey: 'settings.weather.customCityHint', tab: 'weather' },
  { label: 'Weather Provider Priority', desc: 'Prefer Open-Meteo, UAPI, or QWeather, then auto-fallback', labelKey: 'settings.weather.providerPriority.title', descKey: 'settings.weather.providerPriority.hint', tab: 'weather' },
  { label: 'Startup Weather Alert Prompt', desc: 'Before startup auto update check, request QWeather alerts first. Update check continues after you confirm close.', labelKey: 'settings.weather.alert.title', descKey: 'settings.weather.alert.hint', tab: 'weather' },

  { label: 'Player Whitelist', desc: 'Only whitelisted players can trigger music metadata', labelKey: 'settings.music.whitelist.title', descKey: 'settings.music.whitelist.hint', tab: 'music', musicPage: 'whitelist' },
  { label: 'Add Player', desc: 'Enter a player process name manually, or detect it from the current SMTC session', labelKey: 'settings.music.whitelist.addTitle', descKey: 'settings.music.whitelist.addHint', tab: 'music', musicPage: 'whitelist' },

  { label: 'Lyrics Feature', desc: 'When disabled, no lyrics network requests are sent and lyrics are not displayed; while music plays the island shows only the song title', labelKey: 'settings.music.lyrics.enabledTitle', descKey: 'settings.music.lyrics.enabledHint', tab: 'music', musicPage: 'lyrics' },
  { label: 'Translation Lyrics', desc: 'When disabled, translation lyrics are not displayed and the island does not switch to translation lyrics state', labelKey: 'settings.music.lyrics.translationTitle', descKey: 'settings.music.lyrics.translationHint', tab: 'music', musicPage: 'lyrics' },
  { label: 'Lyrics Source', desc: 'Auto mode selects source by detected SMTC player and falls back to LRCLIB', labelKey: 'settings.music.lyrics.title', descKey: 'settings.music.lyrics.hint', tab: 'music', musicPage: 'lyrics' },
  { label: 'Lyrics Display', desc: 'Control how lyrics are rendered on screen', labelKey: 'settings.music.lyrics.displayTitle', descKey: 'settings.music.lyrics.displayHint', tab: 'music', musicPage: 'lyrics' },
  { label: 'Lyrics Calibration', desc: 'Resync playback position after the selected delay while playing. Pausing stops the countdown; changes apply to the current song immediately.', labelKey: 'settings.music.lyrics.calibrateTitle', descKey: 'settings.music.lyrics.calibrateHint', tab: 'music', musicPage: 'lyrics' },

  { label: 'SMTC Auto Unsubscribe', desc: 'Clean stale sessions with no updates for long periods', labelKey: 'settings.music.smtc.title', descKey: 'settings.music.smtc.hint', tab: 'music', musicPage: 'smtc' },
  // ── AI Agent ──

  { label: 'Show/Hide Island Shortcut', desc: 'Click Edit and press keys (e.g. Alt+X, Ctrl+Shift+H)', labelKey: 'settings.shortcut.window.toggleIsland.title', descKey: 'settings.shortcut.window.toggleIsland.hint', tab: 'shortcut' },
  { label: 'Quit Capsule Shortcut', desc: 'Press to quit Capsule immediately', labelKey: 'settings.shortcut.window.quitApp.title', descKey: 'settings.shortcut.window.quitApp.hint', tab: 'shortcut' },
  { label: 'Reset Position Shortcut', desc: 'Press to reset island to top-center default position', labelKey: 'settings.shortcut.window.resetPosition.title', descKey: 'settings.shortcut.window.resetPosition.hint', tab: 'shortcut' },
  { label: 'Show/Hide Tray Icon Shortcut', desc: 'Press to toggle the tray icon visibility', labelKey: 'settings.shortcut.window.toggleTray.title', descKey: 'settings.shortcut.window.toggleTray.hint', tab: 'shortcut' },
  { label: 'Show Settings Window Shortcut', desc: 'Only works in standalone mode: press to open the standalone settings window and switch to the Settings page', labelKey: 'settings.shortcut.window.showConfig.title', descKey: 'settings.shortcut.window.showConfig.hint', tab: 'shortcut' },
  { label: 'Open Clipboard History Shortcut', desc: 'Press to open Dynamic Island and jump directly to Clipboard History', labelKey: 'settings.shortcut.window.openClipboardHistory.title', descKey: 'settings.shortcut.window.openClipboardHistory.hint', tab: 'shortcut' },
  { label: 'Toggle Mouse Passthrough Shortcut', desc: 'Press to lock or unlock mouse passthrough; when locked, Dynamic Island will not intercept mouse events', labelKey: 'settings.shortcut.window.togglePassthrough.title', descKey: 'settings.shortcut.window.togglePassthrough.hint', tab: 'shortcut' },
  { label: 'Toggle UI State Lock Shortcut', desc: 'Press to lock the current UI state. While locked, mouse enter/leave or auto logic will not change state. Press again to unlock', labelKey: 'settings.shortcut.window.toggleUiLock.title', descKey: 'settings.shortcut.window.toggleUiLock.hint', tab: 'shortcut' },
  { label: 'Toggle Shape Mode Shortcut', desc: 'Press to quickly switch between Notch and Pill shape modes', labelKey: 'settings.shortcut.window.toggleShapeMode.title', descKey: 'settings.shortcut.window.toggleShapeMode.hint', tab: 'shortcut' },

  { label: 'Area Screenshot Shortcut', desc: 'Press to start area screenshot flow', labelKey: 'settings.shortcut.capture.screenshot.title', descKey: 'settings.shortcut.capture.screenshot.hint', tab: 'shortcut' },

  { label: 'Next Song Shortcut', desc: 'Trigger system next-track media key', labelKey: 'settings.shortcut.media.nextSong.title', descKey: 'settings.shortcut.media.nextSong.hint', tab: 'shortcut' },
  { label: 'Play/Pause Shortcut', desc: 'Trigger system play/pause media key', labelKey: 'settings.shortcut.media.playPause.title', descKey: 'settings.shortcut.media.playPause.hint', tab: 'shortcut' },


];
