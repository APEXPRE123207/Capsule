// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License

export type IslandState =
  | 'splash'
  | 'guide'
  | 'idle'
  | 'lyrics'
  | 'hover'
  | 'expanded'
  | 'maxExpand'
  | 'notification'
  | 'fileTransfer'
  | 'screenshot';

export type HoverTab = 'tools' | 'music' | 'weather';
export type ExpandTab = 'overview' | 'music' | 'translate' | 'monitor' | 'ocr';
export type MaxTab =
  | 'music'
  | 'album'
  | 'apps'
  | 'files'
  | 'clipboard'
  | 'toolbox'
  | 'ocr'
  | 'translate'
  | 'favorites'
  | 'settings';

export type LightsColorMode =
  | 'album'
  | 'capsule'
  | 'rainbow'
  | 'white'
  | 'cyan'
  | 'purple'
  | 'sunset'
  | 'emerald'
  | 'custom';

export interface BgMedia {
  type: 'image' | 'video';
  source: string;
}

export interface WeatherLocation {
  city: string;
  lat: number;
  lon: number;
}

export interface AlbumItem {
  id: number;
  path: string;
  name: string;
  ext: string;
  type: 'image' | 'video';
}

export interface UrlFavorite {
  id: number;
  title: string;
  url: string;
}

export interface NavLayoutItem {
  id: string;
  visible: boolean;
}

export interface Settings {
  // Onboarding & Core
  firstLaunch: boolean;
  showIntro: boolean;
  splashBgColor: string;

  // Appearance & Fonts
  theme: 'dark' | 'light' | 'system';
  accent: string;
  opacity: number;
  cornerRadius: number;
  cornerStyle: 'rounded' | 'concave';
  scale: number;
  uiFont: string;
  lyricsFont: string;
  animationSpeed: 'slow' | 'medium' | 'fast';
  springAnimation: boolean;
  expandTabAnim: boolean;
  maxExpandTabAnim: boolean;

  // Background Media
  bgMedia: BgMedia | null;
  bgOpacity: number;
  bgBlur: number;
  bgVideoFit: 'cover' | 'contain';
  bgVideoMuted: boolean;
  bgVideoLoop: boolean;

  // Position, Shape & Behavior
  shapeMode: 'pill' | 'notch';
  lockPosition: boolean;
  clickToExpand: boolean;
  autoCollapse: boolean;
  alwaysOnTop: boolean;
  hideFromCapture: boolean;
  autoHideFullscreen: boolean;
  hiddenProcesses: string[];
  hoverScreenshotMode: 'area' | 'display';
  performanceMode: boolean;
  autoStart: boolean;

  // Layout Customization
  overviewClockStyle: 'classic' | 'minimal' | 'gradient';
  expandLayout: NavLayoutItem[];
  maxExpandLayout: NavLayoutItem[];

  // Album Carousel
  albumItems: AlbumItem[];
  albumAutoplay: boolean;
  albumIntervalSec: number;
  albumFilter: 'all' | 'image' | 'video';

  // Sound & Notifications
  globalVolume: number;
  notifySound: boolean;
  notifyDurationSec: number;

  // Music, Lyrics & Lights
  musicWhitelist: string[];
  lyricsEnabled: boolean;
  lyricsAutoExpand: boolean;
  lyricsTranslationEnabled: boolean;
  lyricsOffsetMs: number;
  lyricsSource: 'auto' | 'lrclib';
  smtcAutoCleanup: boolean;
  lightsEnabled: boolean;
  lightsColorMode: LightsColorMode;
  lightsCustomColor: string;
  lightsOrbitRing: boolean;
  lightsBorderBars: boolean;
  lightsOuterGlow: boolean;
  lightsWave: boolean;
  lightsMiniEq: boolean;
  lightsSpinRing: boolean;

  // Weather & Network
  tempUnit: 'C' | 'F';
  weatherLocation: WeatherLocation | null;
  weatherLocationPriority: 'ip' | 'custom';
  networkTimeoutMs: number;

  // System Monitor & Capture / OCR / Translate
  monitorRefreshMs: number;
  monitorCpuColor: string;
  monitorMemColor: string;
  monitorDiskColor: string;
  ocrDefaultLang: string;
  translateDefaultSource: string;
  translateDefaultTarget: string;

  // Apps, Files, Favorites & Clipboard
  urlFavorites: UrlFavorite[];
  pinnedApps: string[];
  searchRoots: string[];
  clipboardEnabled: boolean;
  clipboardLimit: number;
  clipboardExitOnCopy: boolean;
  sensitiveMask: boolean;
  clipboardUrlMonitor: boolean;
  urlBlacklist: string[];

  // Global Shortcuts
  toggleHotkey: string;
  quitHotkey: string;
  resetPosHotkey: string;
  screenshotHotkey: string;
  clipboardHotkey: string;
  shapeModeHotkey: string;
  uiLockHotkey: string;
  mediaPlayPauseHotkey: string;
  mediaNextHotkey: string;
}

export interface MediaInfo {
  active: boolean;
  appId?: string;
  title?: string;
  artist?: string;
  album?: string;
  isPlaying?: boolean;
  positionMs?: number;
  durationMs?: number;
  cover?: string;
}

export interface MediaSessionItem {
  appId: string;
  isPlaying: boolean;
  title: string;
}

export interface LyricLine {
  timeMs: number;
  text: string;
}

export interface WeatherForecastDay {
  date: string;
  min: number;
  max: number;
  code: number;
  rain: number;
}

export interface WeatherInfo {
  city: string;
  tempC: number;
  humidity: number;
  windKmh: number;
  desc: string;
  forecast: WeatherForecastDay[];
}

export interface TimerState {
  h: number;
  m: number;
  s: number;
  remaining: number;
  running: boolean;
  paused: boolean;
}

export interface ClipboardItem {
  id: number;
  text: string;
  timestamp: number;
  pinned: boolean;
  sensitive: boolean;
}

export interface OcrHistoryItem {
  id: number;
  text: string;
  timestamp: number;
}

export interface AppEntry {
  name: string;
  path: string;
  ext: string;
}

export interface FileEntry {
  name: string;
  path: string;
  isDir: boolean;
  size: number;
  ext: string;
}

export interface SystemSnapshot {
  cpu?: { usage: number; name: string; cores: number; freqMhz: number };
  memory?: { used: number; total: number; percent: number };
  network?: { rxBps: number; txBps: number };
  disks?: Array<{ mount: string; total: number; used: number; free: number }>;
  battery?: { present: boolean; percent: number | null; charging: boolean };
  os?: { name: string; version: string; host: string; uptimeSec: number };
}

export interface NotificationPayload {
  title: string;
  body: string;
}
