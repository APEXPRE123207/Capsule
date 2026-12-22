// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AppWindow,
  ArrowLeftRight,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Clipboard,
  Cloud,
  FolderSearch,
  Image,
  Maximize2,
  Minimize2,
  Music2,
  Pause,
  Play,
  ScanText,
  Settings as SettingsIcon,
  Wrench,
} from 'lucide-react';
import { formatTemp, hexToRgb, invoke, listen, WMO_TEXT } from './lib/ipc';
import { findActiveLyricIndex, parseLrc } from './lib/lyrics';
import { navWheelStepper } from './lib/wheel';
import type {
  AlbumItem,
  ClipboardItem,
  ExpandTab,
  HoverTab,
  IslandState,
  LyricLine,
  MaxTab,
  MediaInfo,
  NotificationPayload,
  Settings,
  TimerState,
  UrlFavorite,
  WeatherInfo,
} from './types';
import { AlbumView } from './components/AlbumView';
import { ClipboardView } from './components/ClipboardView';
import { FavoritesView, DropZoneView } from './components/FavoritesView';
import { FileSearchView } from './components/FileSearchView';
import { GuideView } from './components/GuideView';
import { HoverView } from './components/HoverView';
import { LauncherView } from './components/LauncherView';
import { MonitorView } from './components/MonitorView';
import { MusicView } from './components/MusicView';
import { OcrView } from './components/OcrView';
import { ScreenshotOverlay } from './components/ScreenshotOverlay';
import { SettingsView } from './components/SettingsView';
import { SplashView } from './components/SplashView';
import { ToolboxView } from './components/ToolboxView';
import { TranslateView } from './components/TranslateView';
import { BorderVisualizer, MiniEq } from './components/Visualizer';

const DEFAULT_SETTINGS: Settings = {
  // Onboarding & Core
  firstLaunch: true,
  showIntro: true,
  splashBgColor: '#000000',

  // Appearance & Fonts
  theme: 'dark',
  accent: '#ffffff',
  opacity: 100,
  cornerRadius: 26,
  cornerStyle: 'rounded',
  scale: 100,
  uiFont: 'system',
  lyricsFont: 'system',
  animationSpeed: 'medium',
  springAnimation: true,
  expandTabAnim: true,
  maxExpandTabAnim: true,

  // Background Media
  bgMedia: null,
  bgOpacity: 35,
  bgBlur: 4,
  bgVideoFit: 'cover',
  bgVideoMuted: true,
  bgVideoLoop: true,

  // Position, Shape & Behavior
  shapeMode: 'pill',
  lockPosition: false,
  clickToExpand: true,
  autoCollapse: true,
  alwaysOnTop: true,
  hideFromCapture: false,
  autoHideFullscreen: false,
  hiddenProcesses: [],
  hoverScreenshotMode: 'area',
  performanceMode: false,
  autoStart: false,

  // Layout Customization
  overviewClockStyle: 'classic',
  expandLayout: [
    { id: 'overview', visible: true },
    { id: 'music', visible: true },
    { id: 'translate', visible: true },
    { id: 'monitor', visible: true },
    { id: 'ocr', visible: true },
  ],
  maxExpandLayout: [
    { id: 'music', visible: true },
    { id: 'album', visible: true },
    { id: 'apps', visible: true },
    { id: 'files', visible: true },
    { id: 'clipboard', visible: true },
    { id: 'toolbox', visible: true },
    { id: 'ocr', visible: true },
    { id: 'translate', visible: true },
    { id: 'favorites', visible: true },
    { id: 'settings', visible: true },
  ],

  // Album Carousel
  albumItems: [],
  albumAutoplay: true,
  albumIntervalSec: 8,
  albumFilter: 'all',

  // Sound & Notifications
  globalVolume: 80,
  notifySound: false,
  notifyDurationSec: 3,

  // Music, Lyrics & Lights
  musicWhitelist: [],
  lyricsEnabled: true,
  lyricsAutoExpand: true,
  lyricsTranslationEnabled: false,
  lyricsOffsetMs: 0,
  lyricsSource: 'auto',
  smtcAutoCleanup: true,
  lightsEnabled: true,
  lightsColorMode: 'album',
  lightsCustomColor: '#ffffff',
  lightsOrbitRing: true,
  lightsBorderBars: false,
  lightsOuterGlow: true,
  lightsWave: true,
  lightsMiniEq: true,
  lightsSpinRing: true,

  // Weather & Network
  tempUnit: 'C',
  weatherLocation: null,
  weatherLocationPriority: 'ip',
  networkTimeoutMs: 10000,

  // System Monitor & Capture / OCR / Translate
  monitorRefreshMs: 1500,
  monitorCpuColor: '#38bdf8',
  monitorMemColor: '#a855f7',
  monitorDiskColor: '#34d399',
  ocrDefaultLang: 'auto',
  translateDefaultSource: 'auto',
  translateDefaultTarget: 'en',

  // Apps, Files, Favorites & Clipboard
  urlFavorites: [],
  pinnedApps: [],
  searchRoots: [],
  clipboardEnabled: true,
  clipboardLimit: 80,
  clipboardExitOnCopy: false,
  sensitiveMask: true,
  clipboardUrlMonitor: true,
  urlBlacklist: [],

  // Global Shortcuts
  toggleHotkey: 'Alt+Space',
  quitHotkey: '',
  resetPosHotkey: '',
  screenshotHotkey: '',
  clipboardHotkey: '',
  shapeModeHotkey: '',
  uiLockHotkey: '',
  mediaPlayPauseHotkey: '',
  mediaNextHotkey: '',
};

const EXPAND_TABS: Array<{ id: ExpandTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: Cloud },
  { id: 'music', label: 'Music', icon: Music2 },
  { id: 'translate', label: 'Translate', icon: ArrowLeftRight },
  { id: 'monitor', label: 'Monitor', icon: Activity },
  { id: 'ocr', label: 'OCR', icon: ScanText },
];

const MAX_TABS: Array<{ id: MaxTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'music', label: 'Music', icon: Music2 },
  { id: 'album', label: 'Album', icon: Image },
  { id: 'apps', label: 'Apps', icon: AppWindow },
  { id: 'files', label: 'Files', icon: FolderSearch },
  { id: 'clipboard', label: 'Clipboard', icon: Clipboard },
  { id: 'toolbox', label: 'Toolbox', icon: Wrench },
  { id: 'ocr', label: 'OCR', icon: ScanText },
  { id: 'translate', label: 'Translate', icon: ArrowLeftRight },
  { id: 'favorites', label: 'Favorites', icon: Bookmark },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

function extractCoverColor(src: string): Promise<[number, number, number] | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 20;
        c.height = 20;
        const ctx = c.getContext('2d');
        if (!ctx) { resolve(null); return; }
        ctx.drawImage(img, 0, 0, 20, 20);
        const data = ctx.getImageData(0, 0, 20, 20).data;
        let rSum = 0, gSum = 0, bSum = 0, count = 0;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
          if (a < 180) continue;
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          if (lum < 28 || lum > 235) continue;
          rSum += r; gSum += g; bSum += b; count++;
        }
        if (!count) { resolve(null); return; }
        resolve([Math.round(rSum / count), Math.round(gSum / count), Math.round(bSum / count)]);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export default function App() {
  const islandRef = useRef<HTMLDivElement | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<IslandState>('idle');
  const [hoverTab, setHoverTab] = useState<HoverTab>('tools');
  const [expandTab, setExpandTab] = useState<ExpandTab>('overview');
  const [maxTab, setMaxTab] = useState<MaxTab>('music');

  const [clock, setClock] = useState(() => new Date());
  const [timer, setTimer] = useState<TimerState>({ h: 0, m: 0, s: 0, remaining: 0, running: false, paused: false });
  const [media, setMedia] = useState<MediaInfo>({ active: false });
  const [albumColor, setAlbumColor] = useState<[number, number, number] | null>(null);
  const [lyricsLines, setLyricsLines] = useState<LyricLine[]>([]);
  const [lyricsPlain, setLyricsPlain] = useState('');
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const lyricsCacheRef = useRef<Map<string, { synced: string; plain: string }>>(new Map());
  const lastTrackKeyRef = useRef('');
  const lastCoverRef = useRef('');

  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [clipItems, setClipItems] = useState<ClipboardItem[]>([]);
  const [ocrText, setOcrText] = useState('');
  const [translateSrc, setTranslateSrc] = useState('');
  const [bgResolvedUrl, setBgResolvedUrl] = useState('');
  const [dropPaths, setDropPaths] = useState<string[]>([]);
  const [notif, setNotif] = useState<NotificationPayload | null>(null);
  const notifTimerRef = useRef<number | null>(null);
  const prevStateRef = useRef<IslandState>('idle');
  const [shot, setShot] = useState<{ dataUrl: string; width: number; height: number } | null>(null);
  const [uiLocked, setUiLocked] = useState(false);
  const uiLockedRef = useRef(false);
  uiLockedRef.current = uiLocked;
  const hotkeyActionsRef = useRef<{ screenshot: () => void; media: (action: string, ms?: number) => void }>({
    screenshot: () => {},
    media: () => {},
  });

  const dragRef = useRef<{ active: boolean; moved: boolean; startX: number; startY: number; lastX: number; lastY: number }>({
    active: false, moved: false, startX: 0, startY: 0, lastX: 0, lastY: 0,
  });
  const suppressClickRef = useRef(false);
  const stateRef = useRef(state);
  const settingsRef = useRef(settings);
  const mediaRef = useRef(media);
  stateRef.current = state;
  settingsRef.current = settings;
  mediaRef.current = media;

  const transitionTo = useCallback((next: IslandState, resetTab = true) => {
    setState((prev) => {
      if (prev === next) return prev;
      if (next !== 'notification' && next !== 'screenshot') prevStateRef.current = prev;
      return next;
    });
    if (resetTab) {
      if (next === 'expanded') setExpandTab('overview');
      if (next === 'maxExpand') setMaxTab('music');
    }
    invoke('set_island_state', { newState: next }).catch(() => {});
  }, []);

  const notify = useCallback((title: string, body: string) => {
    setNotif({ title, body });
    if (notifTimerRef.current) window.clearTimeout(notifTimerRef.current);
    const ms = Math.max(1500, (settingsRef.current.notifyDurationSec || 3) * 1000);
    const prev = stateRef.current;
    if (prev !== 'maxExpand' && prev !== 'expanded' && prev !== 'guide' && prev !== 'splash') {
      prevStateRef.current = prev === 'notification' ? prevStateRef.current : prev;
      transitionTo('notification', false);
      notifTimerRef.current = window.setTimeout(() => {
        setNotif(null);
        const back = prevStateRef.current === 'notification' ? 'idle' : prevStateRef.current;
        transitionTo(back, false);
      }, ms);
    } else {
      notifTimerRef.current = window.setTimeout(() => setNotif(null), ms);
    }
  }, [transitionTo]);

  const updateSetting = useCallback(async <K extends keyof Settings>(key: K, value: Settings[K]) => {
    settingsRef.current = { ...settingsRef.current, [key]: value };
    setSettings((prev) => ({ ...prev, [key]: value }));
    await invoke('set_setting', { key, value }).catch(() => {});
  }, []);

  // Load settings & initial clipboard history on boot
  useEffect(() => {
    let alive = true;
    (async () => {
      const loaded = await invoke<Partial<Settings>>('get_settings').catch(() => ({} as Partial<Settings>));
      const merged: Settings = { ...DEFAULT_SETTINGS, ...loaded };
      if (!alive) return;
      setSettings(merged);
      const initial: IslandState = merged.showIntro ? 'splash' : merged.firstLaunch ? 'guide' : 'idle';
      transitionTo(initial, false);
      const hist = await invoke<ClipboardItem[]>('clipboard_list').catch(() => []);
      if (alive && Array.isArray(hist)) setClipItems(hist);
      setReady(true);
    })();
    return () => { alive = false; };
  }, [transitionTo]);

  // Apply theme, accent, opacity, radius CSS variables
  useEffect(() => {
    const resolveTheme = () => {
      if (settings.theme === 'system') {
        return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
      }
      return settings.theme;
    };
    const apply = () => {
      document.body.dataset.theme = resolveTheme();
    };
    apply();
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    mq.addEventListener('change', apply);
    const root = document.documentElement.style;
    const [r, g, b] = hexToRgb(settings.accent);
    root.setProperty('--accent', settings.accent);
    root.setProperty('--accent-rgb', `${r}, ${g}, ${b}`);
    root.setProperty('--island-opacity', (Math.max(40, Math.min(100, settings.opacity)) / 100).toFixed(2));
    root.setProperty('--island-radius', `${settings.cornerRadius}px`);
    document.body.style.fontFamily =
      settings.uiFont && settings.uiFont !== 'system'
        ? `"${settings.uiFont}", "Segoe UI", system-ui, sans-serif`
        : '';
    root.setProperty(
      '--lyrics-font',
      settings.lyricsFont && settings.lyricsFont !== 'system'
        ? `"${settings.lyricsFont}", "Segoe UI", system-ui, sans-serif`
        : 'inherit'
    );
    return () => mq.removeEventListener('change', apply);
  }, [settings.theme, settings.accent, settings.opacity, settings.cornerRadius, settings.uiFont, settings.lyricsFont]);

  // Resolve custom background media via local authenticated asset server
  useEffect(() => {
    let alive = true;
    if (!settings.bgMedia?.source) {
      setBgResolvedUrl('');
      return;
    }
    invoke<string>('asset_url', { path: settings.bgMedia.source })
      .then((url) => { if (alive) setBgResolvedUrl(url); })
      .catch(() => { if (alive) setBgResolvedUrl(''); });
    return () => { alive = false; };
  }, [settings.bgMedia?.source]);

  // Fetch weather (auto IP geolocation fallback)
  const refreshWeather = useCallback(async () => {
    const loc = settingsRef.current.weatherLocation;
    try {
      let lat = loc?.lat;
      let lon = loc?.lon;
      let city = loc?.city;
      if (lat == null || lon == null) {
        const ip = await invoke<{ city?: string; latitude?: number; longitude?: number }>('net_get_json', {
          url: 'https://ipwho.is/',
        }).catch(() => null);
        if (ip && typeof ip.latitude === 'number' && typeof ip.longitude === 'number') {
          lat = ip.latitude;
          lon = ip.longitude;
          city = ip.city || 'Local';
        } else {
          lat = 22.5726;
          lon = 88.3639;
          city = 'Kolkata';
        }
      }
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=4&timezone=auto`;
      const data = await invoke<{
        current?: { temperature_2m?: number; relative_humidity_2m?: number; wind_speed_10m?: number; weather_code?: number };
        daily?: { time?: string[]; weather_code?: number[]; temperature_2m_min?: number[]; temperature_2m_max?: number[]; precipitation_probability_max?: number[] };
      }>('net_get_json', { url });
      const cur = data?.current || {};
      const daily = data?.daily || {};
      const forecast = (daily.time || []).slice(0, 4).map((date, i) => ({
        date,
        min: daily.temperature_2m_min?.[i] ?? 0,
        max: daily.temperature_2m_max?.[i] ?? 0,
        code: daily.weather_code?.[i] ?? 0,
        rain: daily.precipitation_probability_max?.[i] ?? 0,
      }));
      setWeather({
        city: city || 'Local',
        tempC: cur.temperature_2m ?? 0,
        humidity: cur.relative_humidity_2m ?? 0,
        windKmh: cur.wind_speed_10m ?? 0,
        desc: WMO_TEXT[cur.weather_code ?? 0] || 'Clear',
        forecast,
      });
    } catch {
      /* ignore transient offline errors */
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    refreshWeather();
    const id = window.setInterval(refreshWeather, 15 * 60 * 1000);
    return () => window.clearInterval(id);
  }, [ready, refreshWeather]);

  // Clock + countdown timer ticker (1s)
  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(new Date());
      setTimer((prev) => {
        if (!prev.running || prev.paused) return prev;
        if (prev.remaining <= 1) {
          window.setTimeout(() => notify('Timer Finished', 'Your countdown reached 00:00:00.'), 0);
          return { h: 0, m: 0, s: 0, remaining: 0, running: false, paused: false };
        }
        return { ...prev, remaining: prev.remaining - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [notify]);

  // Clipboard sequence-number poll (1.2s)
  useEffect(() => {
    if (!ready || !settings.clipboardEnabled) return;
    const id = window.setInterval(() => {
      invoke<ClipboardItem | null>('clipboard_poll')
        .then((item) => {
          if (item && item.id) {
            const limit = Math.max(20, Math.min(200, settingsRef.current.clipboardLimit || 80));
            setClipItems((prev) => [item, ...prev.filter((x) => x.id !== item.id)].slice(0, limit));
            if (settingsRef.current.clipboardUrlMonitor && /^https?:\/\/\S+$/i.test(item.text.trim())) {
              const rawUrl = item.text.trim();
              let host = '';
              try { host = new URL(rawUrl).hostname.toLowerCase(); } catch { host = ''; }
              const blocked = (settingsRef.current.urlBlacklist || []).some((d) => host.includes(d.toLowerCase()));
              if (!blocked) notify('URL Copied', host || rawUrl.slice(0, 48));
            }
          }
        })
        .catch(() => {});
    }, settings.performanceMode ? 2400 : 1200);
    return () => window.clearInterval(id);
  }, [ready, settings.clipboardEnabled, settings.performanceMode, notify]);

  // SMTC media polling (1s) + dominant cover color + LRCLIB lyrics caching
  useEffect(() => {
    if (!ready) return;
    let alive = true;
    const pollMedia = async () => {
      const m = await invoke<MediaInfo>('media_current').catch((): MediaInfo => ({ active: false }));
      if (!alive) return;
      setMedia(m || { active: false });

      if (m?.cover && m.cover !== lastCoverRef.current) {
        lastCoverRef.current = m.cover;
        extractCoverColor(m.cover).then((col) => { if (alive && col) setAlbumColor(col); });
      } else if (!m?.cover) {
        lastCoverRef.current = '';
        setAlbumColor(null);
      }

      const trackKey = m?.active && m.title ? `${m.title}::${m.artist || ''}` : '';
      if (trackKey !== lastTrackKeyRef.current) {
        lastTrackKeyRef.current = trackKey;
        if (!trackKey || !settingsRef.current.lyricsEnabled) {
          setLyricsLines([]);
          setLyricsPlain('');
          setLyricsLoading(false);
        } else {
          const cached = lyricsCacheRef.current.get(trackKey);
          if (cached) {
            setLyricsLines(parseLrc(cached.synced));
            setLyricsPlain(cached.plain);
            setLyricsLoading(false);
          } else {
            setLyricsLoading(true);
            setLyricsLines([]);
            setLyricsPlain('');
            invoke<{ synced: string; plain: string }>('fetch_lyrics', {
              title: m.title || '',
              artist: m.artist || '',
              durationSec: m.durationMs ? m.durationMs / 1000 : null,
            })
              .then((res) => {
                if (!alive || lastTrackKeyRef.current !== trackKey) return;
                const synced = res?.synced || '';
                const plain = res?.plain || '';
                lyricsCacheRef.current.set(trackKey, { synced, plain });
                setLyricsLines(parseLrc(synced));
                setLyricsPlain(plain);
              })
              .catch(() => {})
              .finally(() => { if (alive) setLyricsLoading(false); });
          }
        }
      }

      // Auto-expand idle ↔ lyrics bar when music starts/stops
      const st = stateRef.current;
      const autoLyr = settingsRef.current.lyricsEnabled && settingsRef.current.lyricsAutoExpand;
      if (m?.active && m.isPlaying && autoLyr && st === 'idle') {
        transitionTo('lyrics', false);
      } else if ((!m?.active || !m.isPlaying) && st === 'lyrics') {
        transitionTo('idle', false);
      }
    };
    pollMedia();
    const id = window.setInterval(pollMedia, 1000);
    return () => { alive = false; window.clearInterval(id); };
  }, [ready, transitionTo]);

  // Smooth native Tauri tray & file drag-drop events
  useEffect(() => {
    const cleanups: Array<() => void> = [];
    listen<string>('capsule:open-panel', (panel) => {
      if (panel === 'settings') {
        setMaxTab('settings');
        transitionTo('maxExpand', false);
      } else if (panel === 'expanded') {
        transitionTo('expanded', true);
      }
    }).then((fn) => cleanups.push(fn));

    listen<{ paths?: string[] } | string[]>('tauri://drag-drop', (payload) => {
      const paths = Array.isArray(payload) ? payload : payload?.paths || [];
      if (paths.length) {
        setDropPaths(paths);
        transitionTo('fileTransfer', false);
      }
    }).then((fn) => cleanups.push(fn));

    listen<string>('capsule:hotkey', (action) => {
      if (action === 'screenshot') hotkeyActionsRef.current.screenshot();
      else if (action === 'clipboard') {
        setMaxTab('clipboard');
        transitionTo('maxExpand', false);
      } else if (action === 'shape_mode') {
        const next = settingsRef.current.shapeMode === 'pill' ? 'notch' : 'pill';
        updateSetting('shapeMode', next);
      } else if (action === 'ui_lock') {
        setUiLocked((prev) => {
          const next = !prev;
          notify('UI State Lock', next ? 'Locked' : 'Unlocked');
          return next;
        });
      } else if (action === 'media_toggle') hotkeyActionsRef.current.media('toggle');
      else if (action === 'media_next') hotkeyActionsRef.current.media('next');
    }).then((fn) => cleanups.push(fn));

    return () => { cleanups.forEach((fn) => fn()); };
  }, [transitionTo, updateSetting, notify]);

  // Escape keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const st = stateRef.current;
      if (st === 'screenshot') { setShot(null); transitionTo('idle', false); }
      else if (st === 'maxExpand') transitionTo('expanded', true);
      else if (st === 'expanded' || st === 'hover' || st === 'fileTransfer') {
        transitionTo(mediaRef.current.active && mediaRef.current.isPlaying && settingsRef.current.lyricsEnabled ? 'lyrics' : 'idle', false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [transitionTo]);

  // Auto-collapse when mouse leaves window
  useEffect(() => {
    if (!ready || !settings.autoCollapse) return;
    if (state !== 'hover' && state !== 'expanded') return;
    let missCount = 0;
    const id = window.setInterval(() => {
      if (dragRef.current.active || uiLockedRef.current) return;
      invoke<boolean>('get_cursor_in_window')
        .then((inside) => {
          if (inside) {
            missCount = 0;
          } else {
            missCount++;
            if (missCount >= 4) {
              const back: IslandState =
                mediaRef.current.active && mediaRef.current.isPlaying && settingsRef.current.lyricsEnabled && settingsRef.current.lyricsAutoExpand
                  ? 'lyrics'
                  : 'idle';
              transitionTo(back, false);
            }
          }
        })
        .catch(() => {});
    }, 350);
    return () => window.clearInterval(id);
  }, [ready, settings.autoCollapse, state, transitionTo]);

  const handleMediaAction = useCallback((action: string, ms?: number) => {
    invoke('media_control', { action, valueMs: ms ?? null }).catch(() => {});
    if (action === 'seek' && typeof ms === 'number') {
      setMedia((prev) => ({ ...prev, positionMs: ms }));
    }
  }, []);

  const handleScreenshot = useCallback(async () => {
    try {
      const res = await invoke<{ dataUrl: string; width: number; height: number }>('take_screenshot');
      if (res?.dataUrl) {
        setShot(res);
        transitionTo('screenshot', false);
      }
    } catch (err) {
      notify('Screenshot Failed', String(err));
    }
  }, [notify, transitionTo]);

  hotkeyActionsRef.current.screenshot = handleScreenshot;
  hotkeyActionsRef.current.media = handleMediaAction;

  const handleSaveFavorite = useCallback((title: string, url: string) => {
    const cur = settingsRef.current.urlFavorites || [];
    if (cur.some((f) => f.url === url)) {
      notify('Favorites', 'URL is already bookmarked.');
      return;
    }
    const next: UrlFavorite[] = [{ id: Date.now(), title, url }, ...cur];
    updateSetting('urlFavorites', next);
    notify('Saved to Favorites', title);
  }, [notify, updateSetting]);

  const handleAddAlbumPaths = useCallback((paths: string[]) => {
    const videoExts = ['mp4', 'webm', 'mov', 'mkv', 'avi'];
    const cur = settingsRef.current.albumItems || [];
    const now = Date.now();
    const added: AlbumItem[] = paths
      .filter((p) => !cur.some((x) => x.path.toLowerCase() === p.toLowerCase()))
      .map((path, i) => {
        const name = path.split(/[/\\]/).pop() || path;
        const ext = (name.includes('.') ? name.split('.').pop() || '' : '').toLowerCase();
        return { id: now + i, path, name, ext, type: videoExts.includes(ext) ? 'video' : 'image' };
      });
    if (added.length) updateSetting('albumItems', [...added, ...cur]);
    notify('Album', `Added ${added.length} item${added.length === 1 ? '' : 's'}.`);
  }, [notify, updateSetting]);

  // Shared cross-view wheel navigation (Hover ↔ Expanded ↔ MaxExpand)
  const onIslandWheel = (e: React.WheelEvent) => {
    if (state === 'splash' || state === 'guide' || state === 'screenshot') return;
    const target = e.target as HTMLElement;
    if (target.closest('.capsule-scroll')) return;
    const dir = navWheelStepper.consume(e.nativeEvent);
    if (dir === 0) return;

    if (state === 'idle' || state === 'lyrics') {
      if (dir > 0) transitionTo('hover', false);
      return;
    }
    if (state === 'hover') {
      const order: HoverTab[] = ['tools', 'music', 'weather'];
      const idx = order.indexOf(hoverTab);
      if (dir > 0) {
        if (idx < order.length - 1) setHoverTab(order[idx + 1]);
        else transitionTo('expanded', true);
      } else if (idx > 0) {
        setHoverTab(order[idx - 1]);
      } else {
        transitionTo(media.active && media.isPlaying && settings.lyricsEnabled ? 'lyrics' : 'idle', false);
      }
      return;
    }
    if (state === 'expanded') {
      if (dir > 0) transitionTo('maxExpand', true);
      else transitionTo('hover', false);
      return;
    }
    if (state === 'maxExpand') {
      if (dir < 0) transitionTo('expanded', true);
    }
  };

  // Drag-to-move Pill mode
  const onMouseDown = async (e: React.MouseEvent) => {
    if (e.button !== 0 || settings.shapeMode !== 'pill' || settings.lockPosition) return;
    if (state === 'splash' || state === 'guide' || state === 'screenshot') return;
    const target = e.target as HTMLElement;
    if (target.closest('button, input, textarea, select, canvas, video, .capsule-scroll')) return;
    const cur = await invoke<{ x: number; y: number } | null>('get_cursor_pos').catch(() => null);
    if (!cur) return;
    dragRef.current = { active: true, moved: false, startX: cur.x, startY: cur.y, lastX: cur.x, lastY: cur.y };
  };

  useEffect(() => {
    const onMove = () => {
      if (!dragRef.current.active) return;
      invoke<{ x: number; y: number } | null>('get_cursor_pos')
        .then((cur) => {
          if (!cur || !dragRef.current.active) return;
          const dx = cur.x - dragRef.current.lastX;
          const dy = cur.y - dragRef.current.lastY;
          if (Math.abs(cur.x - dragRef.current.startX) > 4 || Math.abs(cur.y - dragRef.current.startY) > 4) {
            dragRef.current.moved = true;
          }
          if (dx !== 0 || dy !== 0) {
            dragRef.current.lastX = cur.x;
            dragRef.current.lastY = cur.y;
            invoke('move_window_delta', { dx, dy }).catch(() => {});
          }
        })
        .catch(() => {});
    };
    const onUp = () => {
      if (dragRef.current.active && dragRef.current.moved) {
        suppressClickRef.current = true;
        window.setTimeout(() => { suppressClickRef.current = false; }, 120);
      }
      dragRef.current.active = false;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  const visibleExpandTabs = useMemo(() => {
    const order = settings.expandLayout || [];
    if (!order.length) return EXPAND_TABS;
    const map = new Map(EXPAND_TABS.map((t) => [t.id, t]));
    const out = order.filter((x) => x.visible && map.has(x.id as ExpandTab)).map((x) => map.get(x.id as ExpandTab)!);
    return out.length ? out : EXPAND_TABS;
  }, [settings.expandLayout]);

  const visibleMaxTabs = useMemo(() => {
    const order = settings.maxExpandLayout || [];
    if (!order.length) return MAX_TABS;
    const map = new Map(MAX_TABS.map((t) => [t.id, t]));
    const out = order.filter((x) => x.visible && map.has(x.id as MaxTab)).map((x) => map.get(x.id as MaxTab)!);
    return out.length ? out : MAX_TABS;
  }, [settings.maxExpandLayout]);

  const activeLyricIdx = useMemo(
    () => findActiveLyricIndex(lyricsLines, media.positionMs || 0, settings.lyricsOffsetMs || 0),
    [lyricsLines, media.positionMs, settings.lyricsOffsetMs]
  );

  const animDuration = settings.animationSpeed === 'fast' ? 0.16 : settings.animationSpeed === 'slow' ? 0.38 : 0.24;
  const motionTransition = settings.springAnimation
    ? { type: 'spring' as const, stiffness: 360, damping: 32, mass: 0.9 }
    : { duration: animDuration, ease: [0.22, 1, 0.36, 1] as const };

  const statePillRadius: Record<IslandState, number> = {
    idle: 21,
    lyrics: 21,
    hover: 30,
    notification: 44,
    expanded: 26,
    maxExpand: 26,
    guide: 26,
    fileTransfer: 26,
    splash: 24,
    screenshot: 0,
  };
  const activeRadius = state === 'splash' ? 24 : statePillRadius[state] ?? settings.cornerRadius;
  const shapeRadius =
    state === 'splash' || settings.shapeMode === 'pill'
      ? `${activeRadius}px`
      : `0 0 ${Math.min(22, activeRadius)}px ${Math.min(22, activeRadius)}px`;

  const lightsActive = Boolean(settings.lightsEnabled && media.active && media.isPlaying && state !== 'splash' && state !== 'screenshot');

  if (state === 'screenshot' && shot) {
    return (
      <ScreenshotOverlay
        shot={shot}
        onClose={() => { setShot(null); transitionTo('idle', false); }}
        onNotify={(title, body) => { setShot(null); notify(title, body); }}
        onOcrResult={(text) => {
          setOcrText(text);
          setMaxTab('ocr');
          transitionTo('maxExpand', false);
        }}
      />
    );
  }

  const isBrowserPreview = import.meta.env.DEV && !(window as unknown as { __TAURI__?: unknown }).__TAURI__;
  const previewSizes: Record<IslandState, [number, number]> = {
    idle: [260, settings.shapeMode === 'pill' ? 52 : 42],
    lyrics: [580, settings.shapeMode === 'pill' ? 52 : 42],
    hover: [580, settings.shapeMode === 'pill' ? 72 : 60],
    notification: [500, settings.shapeMode === 'pill' ? 100 : 88],
    expanded: [860, settings.shapeMode === 'pill' ? 164 : 150],
    maxExpand: [860, settings.shapeMode === 'pill' ? 416 : 400],
    guide: [860, settings.shapeMode === 'pill' ? 416 : 400],
    fileTransfer: [860, settings.shapeMode === 'pill' ? 164 : 150],
    splash: [640, 360],
    screenshot: [860, 416],
  };
  const [pw, ph] = previewSizes[state] || [260, 56];

  const islandNode = (
    <div
      className="relative flex h-full w-full items-stretch justify-stretch p-1 transition-[width,height] duration-300 ease-out"
      style={isBrowserPreview ? { width: pw, height: ph } : undefined}
    >
      <div
        ref={islandRef}
        onWheel={onIslandWheel}
        onMouseDown={onMouseDown}
        onMouseEnter={() => {
          if (!settings.clickToExpand && (state === 'idle' || state === 'lyrics')) {
            transitionTo('hover', false);
          }
        }}
        onClick={() => {
          if (suppressClickRef.current) return;
          if (state === 'idle' || state === 'lyrics') transitionTo('hover', false);
        }}
        style={{ borderRadius: shapeRadius }}
        className={`island-surface relative flex h-full w-full flex-col overflow-hidden transition-[border-radius,border-color,box-shadow] duration-200 ${
          state === 'idle' || state === 'lyrics' ? 'cursor-pointer' : ''
        }`}
      >
        {/* Custom background image or video */}
        {bgResolvedUrl && state !== 'splash' && (
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" style={{ opacity: settings.bgOpacity / 100 }}>
            {settings.bgMedia?.type === 'video' ? (
              <video
                src={bgResolvedUrl}
                autoPlay
                loop={settings.bgVideoLoop}
                muted={settings.bgVideoMuted}
                playsInline
                style={{ objectFit: settings.bgVideoFit, filter: `blur(${settings.bgBlur}px)` }}
                className="h-full w-full"
              />
            ) : (
              <img
                src={bgResolvedUrl}
                alt=""
                style={{ filter: `blur(${settings.bgBlur}px)` }}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        )}

        {/* Ambient breathing wave layer */}
        {lightsActive && settings.lightsWave && (
          <div
            className="wave-layer pointer-events-none absolute inset-0 z-[1]"
            style={{ opacity: 'calc(0.28 + var(--viz-bass) * 0.65)', transform: 'scaleY(calc(0.92 + var(--viz-bass) * 0.16))' }}
          />
        )}

        {/* Bass-reactive rounded-rect contour bars */}
        <BorderVisualizer active={lightsActive} settings={settings} albumColor={albumColor} islandRef={islandRef} />

        {/* Active state content */}
        <div className="relative z-10 flex h-full w-full min-h-0 flex-1 flex-col">
          <AnimatePresence mode="wait">
            {state === 'splash' && (
              <motion.div
                key="splash"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ background: settings.splashBgColor || '#000000' }}
                className="h-full w-full"
              >
                <SplashView onDone={() => transitionTo(settings.firstLaunch ? 'guide' : 'idle', false)} />
              </motion.div>
            )}

            {state === 'guide' && (
              <motion.div key="guide" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={motionTransition} className="h-full w-full">
                <GuideView
                  settings={settings}
                  onUpdate={updateSetting}
                  onComplete={() => {
                    updateSetting('firstLaunch', false);
                    transitionTo('idle', false);
                  }}
                />
              </motion.div>
            )}

            {state === 'idle' && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={motionTransition}
                className="flex h-full w-full items-center justify-between gap-2 px-3"
              >
                <img
                  src={media.active && media.cover ? media.cover : 'assets/capsule_logo.png'}
                  alt="Capsule"
                  className={`h-7 w-7 shrink-0 rounded-full object-cover ${
                    media.active && media.isPlaying && settings.lightsSpinRing ? 'animate-capsule-spin' : ''
                  }`}
                />
                <span className="truncate text-xs font-semibold tabular-nums">
                  {clock.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                </span>
                {media.active && media.isPlaying && settings.lightsMiniEq ? (
                  <MiniEq bars={3} active />
                ) : (
                  <span className="text-[10px] text-[var(--fg-muted)] tabular-nums">
                    {weather ? formatTemp(weather.tempC, settings.tempUnit) : '•••'}
                  </span>
                )}
              </motion.div>
            )}

            {state === 'lyrics' && (
              <motion.div
                key="lyrics"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={motionTransition}
                className="flex h-full w-full items-center gap-3 px-3.5"
              >
                <img
                  src={media.cover || 'assets/capsule_logo.png'}
                  alt=""
                  className={`h-7 w-7 shrink-0 rounded-full object-cover ${
                    media.isPlaying && settings.lightsSpinRing ? 'animate-capsule-spin' : ''
                  }`}
                />
                <span className="shrink-0 text-[11px] font-semibold text-[var(--fg-muted)] tabular-nums">
                  {clock.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <div
                  className="min-w-0 flex-1 truncate text-center text-xs font-medium"
                  style={{ fontFamily: 'var(--lyrics-font)' }}
                >
                  {lyricsLoading
                    ? 'Loading lyrics…'
                    : activeLyricIdx >= 0
                      ? lyricsLines[activeLyricIdx].text
                      : `${media.title || 'Now Playing'}${media.artist ? ` — ${media.artist}` : ''}`}
                </div>
                {settings.lightsMiniEq && media.isPlaying && <MiniEq bars={4} active />}
                <button
                  onClick={(e) => { e.stopPropagation(); handleMediaAction('toggle'); }}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full hover:bg-[var(--surface-hover)]"
                  title="Play / Pause"
                >
                  {media.isPlaying ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                </button>
              </motion.div>
            )}

            {state === 'hover' && (
              <motion.div
                key="hover"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={motionTransition}
                className="h-full w-full"
              >
                <HoverView
                  hoverTab={hoverTab}
                  setHoverTab={setHoverTab}
                  clock={clock}
                  weather={weather}
                  media={media}
                  settings={settings}
                  timer={timer}
                  setTimer={setTimer}
                  onExpand={() => transitionTo('expanded', true)}
                  onMonitor={() => { setExpandTab('monitor'); transitionTo('expanded', false); }}
                  onScreenshot={handleScreenshot}
                  onRefreshWeather={refreshWeather}
                  onMediaAction={handleMediaAction}
                />
              </motion.div>
            )}

            {state === 'expanded' && (
              <motion.div
                key="expanded"
                initial={{ opacity: 0, y: -4, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.985 }}
                transition={motionTransition}
                className="flex h-full min-h-0 flex-col justify-between px-4 pt-2.5 pb-1.5"
              >
                <div className="min-h-0 flex-1 overflow-hidden">
                  {expandTab === 'overview' && (
                    <div className="grid h-full grid-cols-3 gap-2.5">
                      <div className="flex flex-col justify-between rounded-xl border border-white/[0.06] bg-white/[0.04] p-2.5">
                        <div className="text-[10px] text-[var(--fg-muted)]">{clock.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</div>
                        <div
                          className={`text-2xl font-bold tracking-tight tabular-nums ${
                            settings.overviewClockStyle === 'gradient'
                              ? 'bg-gradient-to-r from-cyan-300 via-indigo-300 to-amber-200 bg-clip-text text-transparent'
                              : settings.overviewClockStyle === 'minimal'
                                ? 'font-light tracking-wide'
                                : ''
                          }`}
                        >
                          {clock.toLocaleTimeString('en-GB', { hour12: false })}
                        </div>
                        <div className="truncate text-[10px] text-[var(--fg-dim)]">
                          {weather ? `${weather.city} · ${formatTemp(weather.tempC, settings.tempUnit)} · ${weather.desc}` : 'Loading weather…'}
                        </div>
                      </div>
                      <div className="flex flex-col justify-between rounded-xl border border-white/[0.06] bg-white/[0.04] p-2.5">
                        <div className="flex items-center gap-2">
                          <img src={media.cover || 'assets/capsule_logo.png'} alt="" className="h-9 w-9 rounded-lg object-cover" />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold">{media.active ? media.title : 'Nothing playing'}</div>
                            <div className="truncate text-[10px] text-[var(--fg-muted)]">{media.active ? media.artist : 'Start Spotify or media'}</div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <button onClick={() => handleMediaAction('toggle')} className="rounded-md bg-white/10 px-2.5 py-0.5 text-[11px] font-medium hover:bg-white/20">
                            {media.isPlaying ? 'Pause' : 'Play'}
                          </button>
                          <button onClick={() => { setMaxTab('music'); transitionTo('maxExpand', false); }} className="text-[10px] text-[var(--fg-muted)] hover:text-[var(--fg)]">
                            Lyrics →
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {([
                          ['album', 'Album', Image],
                          ['clipboard', 'Clipboard', Clipboard],
                          ['toolbox', 'Toolbox', Wrench],
                          ['settings', 'Settings', SettingsIcon],
                        ] as const).map(([tab, label, Icon]) => (
                          <button
                            key={tab}
                            onClick={() => { setMaxTab(tab); transitionTo('maxExpand', false); }}
                            className="flex flex-col items-center justify-center gap-1 rounded-xl border border-white/[0.06] bg-white/[0.04] text-[10px] font-medium transition hover:bg-white/[0.09]"
                          >
                            <Icon className="h-3.5 w-3.5 opacity-80" />
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {expandTab === 'music' && (
                    <MusicView media={media} settings={settings} lyricsLines={lyricsLines} activeLyricIdx={activeLyricIdx} lyricsLoading={lyricsLoading} lyricsPlain={lyricsPlain} compact onAction={handleMediaAction} />
                  )}
                  {expandTab === 'translate' && (
                    <TranslateView
                      sourceText={translateSrc}
                      setSourceText={setTranslateSrc}
                      defaultSource={settings.translateDefaultSource}
                      defaultTarget={settings.translateDefaultTarget}
                    />
                  )}
                  {expandTab === 'monitor' && <MonitorView settings={settings} />}
                  {expandTab === 'ocr' && (
                    <OcrView
                      text={ocrText}
                      setText={setOcrText}
                      defaultLang={settings.ocrDefaultLang}
                      onTranslate={(t) => { setTranslateSrc(t); setExpandTab('translate'); }}
                    />
                  )}
                </div>
                <div className="flex shrink-0 items-center justify-between px-2.5 pt-1">
                  <button onClick={() => transitionTo('hover', false)} className="rounded p-0.5 text-[var(--fg-dim)] hover:text-[var(--fg)]" title="Collapse" aria-label="Collapse to hover bar">
                    <ChevronUp className="h-3.5 w-3.5" />
                  </button>
                  <div className="flex items-center gap-2.5">
                    {visibleExpandTabs.map((t) => (
                      <button
                        key={t.id}
                        title={t.label}
                        aria-label={t.label}
                        onClick={() => setExpandTab(t.id)}
                        className={`nav-dot ${expandTab === t.id ? 'active' : ''}`}
                      />
                    ))}
                  </div>
                  <button onClick={() => transitionTo('maxExpand', true)} className="rounded p-0.5 text-[var(--fg-dim)] hover:text-[var(--fg)]" title="Expand Full Panel" aria-label="Expand full panel">
                    <Maximize2 className="h-3 w-3" />
                  </button>
                </div>
              </motion.div>
            )}

            {state === 'maxExpand' && (
              <motion.div
                key="maxExpand"
                initial={{ opacity: 0, y: -6, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.985 }}
                transition={motionTransition}
                className="flex h-full min-h-0 flex-col justify-between gap-2 px-4 pt-3.5 pb-1.5"
              >
                <div className="min-h-0 flex-1 overflow-hidden">
                  {maxTab === 'music' && (
                    <MusicView media={media} settings={settings} lyricsLines={lyricsLines} activeLyricIdx={activeLyricIdx} lyricsLoading={lyricsLoading} lyricsPlain={lyricsPlain} compact={false} onAction={handleMediaAction} />
                  )}
                  {maxTab === 'album' && <AlbumView settings={settings} onUpdate={updateSetting} onNotify={notify} />}
                  {maxTab === 'apps' && <LauncherView settings={settings} onUpdate={updateSetting} />}
                  {maxTab === 'files' && <FileSearchView settings={settings} onUpdate={updateSetting} onNotify={notify} />}
                  {maxTab === 'clipboard' && (
                    <ClipboardView
                      items={clipItems}
                      setItems={setClipItems}
                      settings={settings}
                      onSaveFavorite={handleSaveFavorite}
                      onAfterCopy={() => transitionTo(media.active && media.isPlaying && settings.lyricsEnabled ? 'lyrics' : 'idle', false)}
                      onNotify={notify}
                    />
                  )}
                  {maxTab === 'toolbox' && <ToolboxView onNotify={notify} />}
                  {maxTab === 'ocr' && (
                    <OcrView
                      text={ocrText}
                      setText={setOcrText}
                      defaultLang={settings.ocrDefaultLang}
                      onTranslate={(t) => { setTranslateSrc(t); setMaxTab('translate'); }}
                    />
                  )}
                  {maxTab === 'translate' && (
                    <TranslateView
                      sourceText={translateSrc}
                      setSourceText={setTranslateSrc}
                      defaultSource={settings.translateDefaultSource}
                      defaultTarget={settings.translateDefaultTarget}
                    />
                  )}
                  {maxTab === 'favorites' && <FavoritesView settings={settings} onUpdate={updateSetting} onNotify={notify} />}
                  {maxTab === 'settings' && (
                    <SettingsView
                      settings={settings}
                      onUpdate={updateSetting}
                      onResetGuide={() => {
                        updateSetting('firstLaunch', true);
                        transitionTo('guide', false);
                      }}
                      onRefreshWeather={refreshWeather}
                      onNotify={notify}
                    />
                  )}
                </div>

                <div className="flex shrink-0 items-center justify-between px-2.5 pt-0.5">
                  <button onClick={() => transitionTo(media.active && media.isPlaying && settings.lyricsEnabled ? 'lyrics' : 'idle', false)} className="rounded p-0.5 text-[var(--fg-dim)] hover:text-[var(--fg)]" title="Collapse" aria-label="Collapse island">
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  <div className="flex items-center gap-2.5">
                    {visibleMaxTabs.map((t) => (
                      <button
                        key={t.id}
                        title={t.label}
                        aria-label={t.label}
                        onClick={() => setMaxTab(t.id)}
                        className={`nav-dot ${maxTab === t.id ? 'active' : ''}`}
                      />
                    ))}
                  </div>
                  <button onClick={() => transitionTo('expanded', true)} className="rounded p-0.5 text-[var(--fg-dim)] hover:text-[var(--fg)]" title="Shrink to Expanded" aria-label="Shrink to expanded">
                    <Minimize2 className="h-3 w-3" />
                  </button>
                </div>
              </motion.div>
            )}

            {state === 'fileTransfer' && (
              <motion.div key="fileTransfer" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="h-full w-full">
                <DropZoneView
                  paths={dropPaths}
                  onOcr={async (path) => {
                    try {
                      const res = await invoke<{ text: string }>('ocr_file', { path, lang: null });
                      setOcrText(res?.text || '');
                      setMaxTab('ocr');
                      transitionTo('maxExpand', false);
                    } catch (err) {
                      notify('OCR Error', String(err));
                    }
                  }}
                  onAddAlbum={(paths) => { handleAddAlbumPaths(paths); transitionTo('idle', false); }}
                  onClose={() => transitionTo('idle', false)}
                />
              </motion.div>
            )}

            {state === 'notification' && notif && (
              <motion.div
                key="notification"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex h-full w-full items-center gap-3 px-4"
              >
                <img src="assets/capsule_logo.png" alt="" className="h-9 w-9 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold">{notif.title}</div>
                  <div className="truncate text-xs text-[var(--fg-muted)]">{notif.body}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Inline toast for notifications inside expanded/maxExpand views */}
        <AnimatePresence>
          {notif && state !== 'notification' && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="pointer-events-none absolute right-3 bottom-3 z-30 max-w-xs rounded-xl border border-[rgba(var(--accent-rgb),0.45)] bg-slate-950/90 px-3 py-2 shadow-xl backdrop-blur-md"
            >
              <div className="text-xs font-semibold text-white">{notif.title}</div>
              <div className="text-[11px] text-white/70">{notif.body}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  if (!isBrowserPreview) return islandNode;

  const previewStates: IslandState[] = ['splash', 'guide', 'idle', 'lyrics', 'hover', 'expanded', 'maxExpand', 'fileTransfer'];
  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center gap-6 overflow-hidden p-6"
      style={{
        background: 'radial-gradient(ellipse at 50% 20%, #1e293b 0%, #0b0f19 60%, #05070c 100%)',
      }}
    >
      <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 backdrop-blur-md">
        {previewStates.map((st) => (
          <button
            key={st}
            onClick={() => transitionTo(st, st === 'expanded' || st === 'maxExpand')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              state === st
                ? 'bg-[var(--accent)] text-slate-950'
                : 'text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            {st}
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-white/15" />
        <button
          onClick={() => updateSetting('shapeMode', settings.shapeMode === 'pill' ? 'notch' : 'pill')}
          className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85 hover:bg-white/20"
        >
          {settings.shapeMode === 'pill' ? 'Pill' : 'Notch'}
        </button>
      </div>
      {islandNode}
    </div>
  );
}
