// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Clipboard,
  Cloud,
  Compass,
  FolderOpen,
  Image,
  Info,
  Keyboard,
  LayoutGrid,
  Move,
  Music2,
  Palette,
  Power,
  Radio,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { invoke } from '../lib/ipc';
import type { LightsColorMode, MediaSessionItem, NavLayoutItem, Settings, WeatherLocation } from '../types';

type SettingsSection =
  | 'index'
  | 'appearance'
  | 'layout'
  | 'position'
  | 'behavior'
  | 'music'
  | 'weather'
  | 'monitor'
  | 'clipboard'
  | 'shortcuts'
  | 'about';

interface SettingsViewProps {
  settings: Settings;
  onUpdate: <K extends keyof Settings>(key: K, value: Settings[K]) => Promise<void>;
  onResetGuide: () => void;
  onRefreshWeather: () => void;
  onNotify: (title: string, body: string) => void;
}

const ACCENTS = ['#ffffff', '#38bdf8', '#a855f7', '#34d399', '#fb923c', '#f43f5e', '#facc15'];

const COLOR_MODES: Array<{ id: LightsColorMode; label: string }> = [
  { id: 'album', label: 'Album' },
  { id: 'capsule', label: 'Neon' },
  { id: 'rainbow', label: 'Rainbow' },
  { id: 'white', label: 'White' },
  { id: 'cyan', label: 'Cyan' },
  { id: 'purple', label: 'Purple' },
  { id: 'sunset', label: 'Sunset' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'custom', label: 'Custom' },
];

const FONT_OPTIONS = [
  { value: 'system', label: 'System Default' },
  { value: 'Segoe UI Variable', label: 'Segoe UI Variable' },
  { value: 'Inter', label: 'Inter' },
  { value: 'Consolas', label: 'Consolas (Mono)' },
  { value: 'Georgia', label: 'Georgia (Serif)' },
];

const TRANS_LANGS = [
  ['auto', 'Auto Detect'],
  ['en', 'English'],
  ['es', 'Spanish'],
  ['fr', 'French'],
  ['de', 'German'],
  ['hi', 'Hindi'],
  ['ja', 'Japanese'],
  ['ko', 'Korean'],
  ['zh', 'Chinese'],
  ['pt', 'Portuguese'],
];

const SEARCH_INDEX: Array<{ label: string; desc: string; section: SettingsSection }> = [
  { label: 'Theme Mode', desc: 'Dark / Light / System island surface', section: 'appearance' },
  { label: 'Accent Color', desc: 'Preset swatches or custom color picker', section: 'appearance' },
  { label: 'Island Opacity', desc: 'Adjust transparency (40% – 100%)', section: 'appearance' },
  { label: 'Corner Radius & Style', desc: 'Rounded or concave Notch corners', section: 'appearance' },
  { label: 'Island Scale', desc: 'Resize Dynamic Island (75% – 140%)', section: 'appearance' },
  { label: 'UI Font & Lyrics Font', desc: 'Choose interface and lyrics typography', section: 'appearance' },
  { label: 'Animation Speed & Spring', desc: 'Morph timing, spring physics, and tab slides', section: 'appearance' },
  { label: 'Splash Background Color', desc: 'Background tint behind intro animation', section: 'appearance' },
  { label: 'Custom Island Background', desc: 'Local image or video wallpaper with blur & opacity', section: 'appearance' },
  { label: 'Overview Clock Style', desc: 'Classic, Minimal, or Gradient center clock', section: 'layout' },
  { label: 'Expanded View Layout', desc: 'Reorder and show/hide Expanded pages', section: 'layout' },
  { label: 'Full View Layout', desc: 'Reorder and show/hide MaxExpand tabs', section: 'layout' },
  { label: 'Album Carousel Settings', desc: 'Autoplay, interval, and default media filter', section: 'layout' },
  { label: 'Island Shape (Pill / Notch)', desc: 'Switch floating oval pill or top-pinned notch', section: 'position' },
  { label: 'Lock Island Position', desc: 'Disable dragging in floating pill mode', section: 'position' },
  { label: 'Quick Nudge & Offset', desc: 'Move island by 10px or reset to top-center', section: 'position' },
  { label: 'Auto-Hide in Fullscreen', desc: 'Hide automatically for fullscreen apps/games', section: 'position' },
  { label: 'Hidden Process Blacklist', desc: 'Auto-hide when listed apps are focused', section: 'position' },
  { label: 'Click to Expand', desc: 'Require click vs hover to open from idle', section: 'behavior' },
  { label: 'Auto-Collapse on Leave', desc: 'Collapse when cursor leaves the island', section: 'behavior' },
  { label: 'Always on Top', desc: 'Keep Capsule floating above windows', section: 'behavior' },
  { label: 'Show Intro Animation', desc: 'Play transparent intro video on launch', section: 'behavior' },
  { label: 'Hover Screenshot Mode', desc: 'Area crop or full-display capture', section: 'behavior' },
  { label: 'Performance Mode', desc: 'Reduce idle animations and background polling', section: 'behavior' },
  { label: 'Start with Windows', desc: 'Opt-in launch at system login', section: 'behavior' },
  { label: 'Hide from Screenshots', desc: 'Opt-in OS content protection flag', section: 'behavior' },
  { label: 'Global Volume & Notifications', desc: 'Sound output, alert sound, toast duration', section: 'behavior' },
  { label: 'Reset Guide', desc: 'Replay the 5-step onboarding wizard', section: 'behavior' },
  { label: 'Music Lights & Color Mode', desc: 'Orbit ring, bass glow, contour bars, wave, EQ', section: 'music' },
  { label: 'Synced Lyrics & Translation', desc: 'LRCLIB lyrics, auto-expand, offset, translation', section: 'music' },
  { label: 'Player Whitelist & SMTC', desc: 'Detect active players and filter media sessions', section: 'music' },
  { label: 'Weather Unit & Location', desc: '°C / °F, priority, city search, IP auto lookup', section: 'weather' },
  { label: 'Network Request Timeout', desc: 'Maximum wait time for lyrics/weather/translate', section: 'weather' },
  { label: 'System Monitor Settings', desc: 'Refresh interval and CPU/RAM/Disk colors', section: 'monitor' },
  { label: 'OCR & Translate Defaults', desc: 'Default OCR language and translation pair', section: 'monitor' },
  { label: 'Clipboard History & Limit', desc: 'Tracking, rolling cap, auto-exit on copy, masking', section: 'clipboard' },
  { label: 'URL Monitor & Blacklist', desc: 'Prompt on copied URLs and ignore blocked domains', section: 'clipboard' },
  { label: 'Global Shortcuts', desc: 'Hotkeys for toggle, quit, screenshot, media, lock', section: 'shortcuts' },
  { label: 'About & Utilities', desc: 'Version, MIT license, data folder, restart, quit', section: 'about' },
];

const SHORTCUT_FIELDS: Array<{ key: keyof Settings; label: string; hint: string }> = [
  { key: 'toggleHotkey', label: 'Show / Hide Island', hint: 'Toggle Capsule visibility globally' },
  { key: 'quitHotkey', label: 'Quit Capsule', hint: 'Exit cleanly immediately' },
  { key: 'resetPosHotkey', label: 'Reset Position', hint: 'Recenter island at top of screen' },
  { key: 'screenshotHotkey', label: 'Area Screenshot', hint: 'Capture screen (auto-hides island)' },
  { key: 'clipboardHotkey', label: 'Open Clipboard History', hint: 'Jump directly to Clipboard tab' },
  { key: 'shapeModeHotkey', label: 'Toggle Pill / Notch', hint: 'Switch island shape mode' },
  { key: 'uiLockHotkey', label: 'Toggle UI State Lock', hint: 'Lock/unlock auto-collapse' },
  { key: 'mediaPlayPauseHotkey', label: 'Play / Pause Media', hint: 'Control active SMTC player' },
  { key: 'mediaNextHotkey', label: 'Next Track', hint: 'Skip to next track' },
];

function formatHotkeyEvent(e: React.KeyboardEvent): string | null {
  const k = e.key;
  if (['Control', 'Shift', 'Alt', 'Meta'].includes(k)) return null;
  const parts: string[] = [];
  if (e.ctrlKey) parts.push('Ctrl');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey) parts.push('Shift');
  const norm = k === ' ' ? 'Space' : k.length === 1 ? k.toUpperCase() : k;
  parts.push(norm);
  return parts.join('+');
}

export function SettingsView({ settings, onUpdate, onResetGuide, onRefreshWeather, onNotify }: SettingsViewProps) {
  const [section, setSection] = useState<SettingsSection>('index');
  const [search, setSearch] = useState('');
  const [sessions, setSessions] = useState<MediaSessionItem[]>([]);
  const [wlInput, setWlInput] = useState('');
  const [procInput, setProcInput] = useState('');
  const [domainInput, setDomainInput] = useState('');
  const [cityQuery, setCityQuery] = useState(settings.weatherLocation?.city || '');
  const [cityResults, setCityResults] = useState<Array<{ name: string; country?: string; latitude: number; longitude: number }>>([]);
  const [searchingCity, setSearchingCity] = useState(false);
  const [recordingKey, setRecordingKey] = useState<keyof Settings | null>(null);
  const [nudgeX, setNudgeX] = useState('0');
  const [nudgeY, setNudgeY] = useState('0');

  const nav: Array<{ id: SettingsSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'index', label: 'Quick Nav', icon: Compass },
    { id: 'appearance', label: 'Theme & Fonts', icon: Palette },
    { id: 'layout', label: 'Layout & Album', icon: LayoutGrid },
    { id: 'position', label: 'Position & Hide', icon: Move },
    { id: 'behavior', label: 'Behavior & Perf', icon: SlidersHorizontal },
    { id: 'music', label: 'Music & Lights', icon: Music2 },
    { id: 'weather', label: 'Weather & Net', icon: Cloud },
    { id: 'monitor', label: 'Monitor & OCR', icon: Activity },
    { id: 'clipboard', label: 'Clipboard & URL', icon: Clipboard },
    { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard },
    { id: 'about', label: 'About', icon: Info },
  ];

  const searchHits = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return SEARCH_INDEX.filter((item) => item.label.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q));
  }, [search]);

  const pickBgMedia = async () => {
    const picked = await invoke<string[]>('pick_files', {
      multi: false,
      filterName: 'Images & Videos',
      extensions: ['png', 'jpg', 'jpeg', 'webp', 'bmp', 'gif', 'mp4', 'webm', 'mov'],
    }).catch(() => []);
    if (!picked?.length) return;
    const source = picked[0];
    const type: 'image' | 'video' = /\.(mp4|webm|mov)$/i.test(source) ? 'video' : 'image';
    await onUpdate('bgMedia', { type, source });
    onNotify('Background Updated', source.split(/[/\\]/).pop() || source);
  };

  const detectSessions = async () => {
    const list = await invoke<MediaSessionItem[]>('media_sessions').catch(() => []);
    setSessions(Array.isArray(list) ? list : []);
  };

  const toggleInList = (key: 'musicWhitelist' | 'hiddenProcesses' | 'urlBlacklist', raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    const cur = settings[key] || [];
    const exists = cur.some((x) => x.toLowerCase() === clean.toLowerCase());
    const next = exists ? cur.filter((x) => x.toLowerCase() !== clean.toLowerCase()) : [...cur, clean];
    onUpdate(key, next);
  };

  const searchCity = async () => {
    const q = cityQuery.trim();
    if (!q) return;
    setSearchingCity(true);
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`;
      const data = await invoke<{ results?: Array<{ name: string; country?: string; latitude: number; longitude: number }> }>('net_get_json', { url });
      setCityResults(data?.results || []);
    } catch {
      setCityResults([]);
    } finally {
      setSearchingCity(false);
    }
  };

  const selectCity = async (loc: WeatherLocation) => {
    await onUpdate('weatherLocation', loc);
    setCityResults([]);
    setCityQuery(loc.city);
    onRefreshWeather();
    onNotify('Weather Location', loc.city);
  };

  const moveLayoutItem = (key: 'expandLayout' | 'maxExpandLayout', idx: number, dir: -1 | 1) => {
    const list = [...(settings[key] || [])];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    onUpdate(key, list);
  };

  const toggleLayoutItem = (key: 'expandLayout' | 'maxExpandLayout', idx: number) => {
    const list: NavLayoutItem[] = [...(settings[key] || [])];
    const item = list[idx];
    if (!item) return;
    if (key === 'expandLayout' && item.id === 'overview') return;
    if (key === 'maxExpandLayout' && item.id === 'settings') return;
    list[idx] = { ...item, visible: !item.visible };
    onUpdate(key, list);
  };

  return (
    <div className="flex h-full min-h-0 gap-2.5">
      <div className="capsule-scroll flex w-[152px] shrink-0 flex-col gap-0 pr-1">
        <div className="px-2 pb-1 text-[13px] font-semibold text-[var(--fg)]">Settings</div>
        {nav.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setSection(item.id)}
              className={`flex items-center gap-2 rounded-md px-1.5 py-[5px] text-left text-[11.5px] font-medium transition ${
                active ? 'text-[var(--fg)]' : 'text-[var(--fg-dim)] hover:text-[var(--fg-muted)]'
              }`}
            >
              <span
                className={`h-3 w-[3px] shrink-0 rounded-full transition-all duration-200 ${
                  active ? 'scale-y-100 bg-[var(--fg)] opacity-100' : 'scale-y-50 bg-transparent opacity-0'
                }`}
              />
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="capsule-scroll flex min-w-0 flex-1 flex-col gap-3 rounded-xl border border-white/[0.06] bg-white/[0.04] p-3.5 text-xs">
        {section === 'index' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-bold">Quick Navigation</div>
              <div className="relative w-64">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-dim)]" />
                <input
                  id="settings-search"
                  name="settingsSearch"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search all settings…"
                  className="capsule-input w-full py-1 pl-8 pr-7 text-[11px]"
                />
                {search && (
                  <button
                    aria-label="Clear search"
                    onClick={() => setSearch('')}
                    className="absolute top-1/2 right-2 -translate-y-1/2 text-[var(--fg-dim)] hover:text-[var(--fg)]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            {search.trim() ? (
              <div className="flex flex-col gap-1.5">
                {searchHits.map((hit) => (
                  <button
                    key={hit.label}
                    onClick={() => { setSection(hit.section); setSearch(''); }}
                    className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-left hover:bg-white/[0.08]"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[var(--fg)]">{hit.label}</div>
                      <div className="truncate text-[10px] text-[var(--fg-dim)]">{hit.desc}</div>
                    </div>
                    <span className="shrink-0 rounded-md bg-white/[0.07] px-2 py-0.5 text-[10px] capitalize text-[var(--fg-muted)]">
                      {hit.section}
                    </span>
                  </button>
                ))}
                {searchHits.length === 0 && <div className="py-8 text-center text-[var(--fg-dim)]">No settings match “{search}”.</div>}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {nav.filter((n) => n.id !== 'index').map((n) => {
                  const Icon = n.icon;
                  return (
                    <button
                      key={n.id}
                      onClick={() => setSection(n.id)}
                      className="flex flex-col items-start gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 text-left transition hover:border-white/20 hover:bg-white/[0.07]"
                    >
                      <Icon className="h-4 w-4 text-[var(--fg-muted)]" />
                      <div className="text-[12px] font-semibold">{n.label}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        {section === 'appearance' && (
          <>
            <div className="text-sm font-bold">Theme &amp; Fonts</div>
            <RowButtons
              label="Theme"
              value={settings.theme}
              options={[['dark', 'Dark'], ['light', 'Light'], ['system', 'System']]}
              onChange={(v) => onUpdate('theme', v as Settings['theme'])}
            />
            <div className="flex items-center justify-between">
              <span>Accent Color</span>
              <div className="flex items-center gap-1.5">
                {ACCENTS.map((c) => (
                  <button
                    key={c}
                    aria-label={`Set accent color ${c}`}
                    onClick={() => onUpdate('accent', c)}
                    style={{ background: c }}
                    className={`h-5 w-5 rounded-full border-2 transition ${settings.accent.toLowerCase() === c ? 'scale-110 border-white' : 'border-transparent hover:scale-105'}`}
                  />
                ))}
                <input
                  type="color"
                  name="customAccentColor"
                  aria-label="Custom accent color"
                  value={settings.accent}
                  onChange={(e) => onUpdate('accent', e.target.value)}
                  className="color-well"
                />
              </div>
            </div>
            <RowRange id="setting-opacity" label={`Opacity (${settings.opacity}%)`} min={40} max={100} value={settings.opacity} onChange={(v) => onUpdate('opacity', v)} />
            <RowRange id="setting-radius" label={`Corner Radius (${settings.cornerRadius}px)`} min={12} max={32} value={settings.cornerRadius} onChange={(v) => onUpdate('cornerRadius', v)} />
            <RowButtons
              label="Notch Corner Style"
              value={settings.cornerStyle}
              options={[['rounded', 'Rounded'], ['concave', 'Concave']]}
              onChange={(v) => onUpdate('cornerStyle', v as Settings['cornerStyle'])}
            />
            <RowRange id="setting-scale" label={`Scale (${settings.scale}%)`} min={75} max={140} value={settings.scale} onChange={(v) => onUpdate('scale', v)} />
            <div className="flex items-center justify-between">
              <label htmlFor="setting-ui-font">UI Font</label>
              <select id="setting-ui-font" name="uiFont" value={settings.uiFont} onChange={(e) => onUpdate('uiFont', e.target.value)} className="capsule-input py-1">
                {FONT_OPTIONS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
            <div className="flex items-center justify-between">
              <label htmlFor="setting-lyrics-font">Lyrics Font</label>
              <select id="setting-lyrics-font" name="lyricsFont" value={settings.lyricsFont} onChange={(e) => onUpdate('lyricsFont', e.target.value)} className="capsule-input py-1">
                {FONT_OPTIONS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
            <div className="flex items-center justify-between">
              <label htmlFor="setting-anim-speed">Animation Speed</label>
              <select id="setting-anim-speed" name="animationSpeed" value={settings.animationSpeed} onChange={(e) => onUpdate('animationSpeed', e.target.value as Settings['animationSpeed'])} className="capsule-input py-1">
                <option value="slow">Slow</option>
                <option value="medium">Medium</option>
                <option value="fast">Fast</option>
              </select>
            </div>
            <RowToggle label="Spring Animations" checked={settings.springAnimation} onChange={(v) => onUpdate('springAnimation', v)} />
            <RowToggle label="Expanded Tab Slide Animation" checked={settings.expandTabAnim} onChange={(v) => onUpdate('expandTabAnim', v)} />
            <RowToggle label="MaxExpand Tab Slide Animation" checked={settings.maxExpandTabAnim} onChange={(v) => onUpdate('maxExpandTabAnim', v)} />
            <div className="flex items-center justify-between">
              <span>Splash Background Color</span>
              <input
                type="color"
                name="splashBgColor"
                aria-label="Splash background color"
                value={settings.splashBgColor}
                onChange={(e) => onUpdate('splashBgColor', e.target.value)}
                className="color-well"
              />
            </div>
            <div className="h-px bg-[var(--border)]" />
            <div className="font-semibold">Custom Island Background</div>
            <div className="flex items-center gap-2">
              <button onClick={pickBgMedia} className="flex items-center gap-1.5 rounded-lg bg-[var(--fg)] px-3 py-1.5 font-semibold text-slate-950">
                <Image className="h-3.5 w-3.5" /> Pick Image / Video
              </button>
              {settings.bgMedia && (
                <button onClick={() => onUpdate('bgMedia', null)} className="flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 hover:bg-red-500/20 hover:text-red-300">
                  <Trash2 className="h-3.5 w-3.5" /> Clear
                </button>
              )}
              <span className="truncate text-[10px] text-[var(--fg-dim)]">
                {settings.bgMedia ? settings.bgMedia.source.split(/[/\\]/).pop() : 'None'}
              </span>
            </div>
            <RowRange id="setting-bg-opacity" label={`Background Opacity (${settings.bgOpacity}%)`} min={5} max={100} value={settings.bgOpacity} onChange={(v) => onUpdate('bgOpacity', v)} />
            <RowRange id="setting-bg-blur" label={`Background Blur (${settings.bgBlur}px)`} min={0} max={20} value={settings.bgBlur} onChange={(v) => onUpdate('bgBlur', v)} />
            <div className="flex items-center justify-between">
              <label htmlFor="setting-bg-fit">Video Fit</label>
              <select id="setting-bg-fit" name="bgVideoFit" value={settings.bgVideoFit} onChange={(e) => onUpdate('bgVideoFit', e.target.value as 'cover' | 'contain')} className="capsule-input py-1">
                <option value="cover">Cover</option>
                <option value="contain">Contain</option>
              </select>
            </div>
            <RowToggle label="Loop Background Video" checked={settings.bgVideoLoop} onChange={(v) => onUpdate('bgVideoLoop', v)} />
            <RowToggle label="Mute Background Video" checked={settings.bgVideoMuted} onChange={(v) => onUpdate('bgVideoMuted', v)} />
          </>
        )}

        {section === 'layout' && (
          <>
            <div className="text-sm font-bold">Layout &amp; Album Carousel</div>
            <RowButtons
              label="Overview Clock Style"
              value={settings.overviewClockStyle}
              options={[['classic', 'Classic'], ['minimal', 'Minimal'], ['gradient', 'Gradient']]}
              onChange={(v) => onUpdate('overviewClockStyle', v as Settings['overviewClockStyle'])}
            />
            <div className="font-semibold">Expanded View Pages</div>
            <div className="flex flex-col gap-1">
              {(settings.expandLayout || []).map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5">
                  <span className={`capitalize ${item.visible ? '' : 'line-through opacity-45'}`}>{item.id}</span>
                  <div className="flex items-center gap-1">
                    <button aria-label="Move up" onClick={() => moveLayoutItem('expandLayout', idx, -1)} className="rounded p-1 hover:bg-white/10"><ArrowUp className="h-3 w-3" /></button>
                    <button aria-label="Move down" onClick={() => moveLayoutItem('expandLayout', idx, 1)} className="rounded p-1 hover:bg-white/10"><ArrowDown className="h-3 w-3" /></button>
                    <input
                      type="checkbox"
                      name={`expand-vis-${item.id}`}
                      aria-label={`Show ${item.id}`}
                      checked={item.visible}
                      disabled={item.id === 'overview'}
                      onChange={() => toggleLayoutItem('expandLayout', idx)}
                      className="h-3.5 w-3.5 accent-[var(--fg)]"
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="font-semibold">MaxExpand Tabs</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(settings.maxExpandLayout || []).map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5">
                  <span className={`capitalize ${item.visible ? '' : 'line-through opacity-45'}`}>{item.id}</span>
                  <div className="flex items-center gap-0.5">
                    <button aria-label="Move earlier" onClick={() => moveLayoutItem('maxExpandLayout', idx, -1)} className="rounded p-0.5 hover:bg-white/10"><ArrowUp className="h-3 w-3" /></button>
                    <button aria-label="Move later" onClick={() => moveLayoutItem('maxExpandLayout', idx, 1)} className="rounded p-0.5 hover:bg-white/10"><ArrowDown className="h-3 w-3" /></button>
                    <input
                      type="checkbox"
                      name={`max-vis-${item.id}`}
                      aria-label={`Show ${item.id}`}
                      checked={item.visible}
                      disabled={item.id === 'settings'}
                      onChange={() => toggleLayoutItem('maxExpandLayout', idx)}
                      className="ml-1 h-3.5 w-3.5 accent-[var(--fg)]"
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="h-px bg-[var(--border)]" />
            <div className="font-semibold">Album Carousel</div>
            <RowToggle label="Autoplay Album Carousel" checked={settings.albumAutoplay} onChange={(v) => onUpdate('albumAutoplay', v)} />
            <RowRange id="setting-album-interval" label={`Carousel Interval (${settings.albumIntervalSec}s)`} min={3} max={60} value={settings.albumIntervalSec} onChange={(v) => onUpdate('albumIntervalSec', v)} />
            <RowButtons
              label="Default Media Filter"
              value={settings.albumFilter}
              options={[['all', 'All'], ['image', 'Images'], ['video', 'Videos']]}
              onChange={(v) => onUpdate('albumFilter', v as Settings['albumFilter'])}
            />
          </>
        )}

        {section === 'position' && (
          <>
            <div className="text-sm font-bold">Position &amp; Auto-Hide</div>
            <RowButtons
              label="Island Shape"
              value={settings.shapeMode}
              options={[['pill', 'Floating Pill'], ['notch', 'Top Notch']]}
              onChange={(v) => onUpdate('shapeMode', v as Settings['shapeMode'])}
            />
            <RowToggle label="Lock Island Position (disable Pill drag)" checked={settings.lockPosition} onChange={(v) => onUpdate('lockPosition', v)} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>Quick Nudge (±10px)</span>
              <div className="flex items-center gap-1">
                <button aria-label="Nudge left" onClick={() => invoke('move_window_delta', { dx: -10, dy: 0 })} className="rounded-lg border border-white/10 p-1.5 hover:bg-white/10"><ArrowLeft className="h-3.5 w-3.5" /></button>
                <button aria-label="Nudge up" onClick={() => invoke('move_window_delta', { dx: 0, dy: -10 })} className="rounded-lg border border-white/10 p-1.5 hover:bg-white/10"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button aria-label="Nudge down" onClick={() => invoke('move_window_delta', { dx: 0, dy: 10 })} className="rounded-lg border border-white/10 p-1.5 hover:bg-white/10"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button aria-label="Nudge right" onClick={() => invoke('move_window_delta', { dx: 10, dy: 0 })} className="rounded-lg border border-white/10 p-1.5 hover:bg-white/10"><ArrowRight className="h-3.5 w-3.5" /></button>
                <button onClick={() => invoke('reset_window_position')} className="ml-1 flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 hover:bg-white/10">
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Precise Offset (px)</span>
              <div className="flex items-center gap-1.5">
                <input name="nudgeX" value={nudgeX} onChange={(e) => setNudgeX(e.target.value)} className="capsule-input w-16 text-center" placeholder="dx" />
                <input name="nudgeY" value={nudgeY} onChange={(e) => setNudgeY(e.target.value)} className="capsule-input w-16 text-center" placeholder="dy" />
                <button
                  onClick={() => invoke('move_window_delta', { dx: Number(nudgeX) || 0, dy: Number(nudgeY) || 0 })}
                  className="rounded-lg bg-[var(--fg)] px-3 py-1 font-semibold text-slate-950"
                >
                  Apply
                </button>
              </div>
            </div>
            <div className="h-px bg-[var(--border)]" />
            <RowToggle label="Auto-Hide in Fullscreen Apps" checked={settings.autoHideFullscreen} onChange={(v) => onUpdate('autoHideFullscreen', v)} />
            <div className="font-semibold">Hidden Process Blacklist</div>
            <div className="flex gap-1.5">
              <input
                name="hiddenProcessInput"
                value={procInput}
                onChange={(e) => setProcInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && procInput.trim()) {
                    toggleInList('hiddenProcesses', procInput);
                    setProcInput('');
                  }
                }}
                placeholder="e.g. game.exe or vlc.exe"
                className="capsule-input flex-1"
              />
              <button onClick={() => { if (procInput.trim()) { toggleInList('hiddenProcesses', procInput); setProcInput(''); } }} className="rounded-lg bg-[var(--fg)] px-3 py-1 font-semibold text-slate-950">Add</button>
            </div>
            {settings.hiddenProcesses.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {settings.hiddenProcesses.map((p) => (
                  <button key={p} onClick={() => toggleInList('hiddenProcesses', p)} className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] hover:bg-red-500/20">
                    {p} ×
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        {section === 'behavior' && (
          <>
            <div className="text-sm font-bold">Behavior, Sound &amp; Performance</div>
            <RowToggle label="Click to Expand (easier dragging)" checked={settings.clickToExpand} onChange={(v) => onUpdate('clickToExpand', v)} />
            <RowToggle label="Auto-collapse when cursor leaves" checked={settings.autoCollapse} onChange={(v) => onUpdate('autoCollapse', v)} />
            <RowToggle label="Always on Top" checked={settings.alwaysOnTop} onChange={(v) => onUpdate('alwaysOnTop', v)} />
            <RowToggle label="Show Intro Video on Launch" checked={settings.showIntro} onChange={(v) => onUpdate('showIntro', v)} />
            <RowButtons
              label="Hover Screenshot Button"
              value={settings.hoverScreenshotMode}
              options={[['area', 'Area Crop'], ['display', 'Full Screen']]}
              onChange={(v) => onUpdate('hoverScreenshotMode', v as Settings['hoverScreenshotMode'])}
            />
            <RowToggle label="Performance Mode (lighter polling)" checked={settings.performanceMode} onChange={(v) => onUpdate('performanceMode', v)} />
            <RowToggle label="Start with Windows (opt-in)" checked={settings.autoStart} onChange={(v) => onUpdate('autoStart', v)} />
            <RowToggle label="Hide from Screenshots (opt-in)" checked={settings.hideFromCapture} onChange={(v) => onUpdate('hideFromCapture', v)} />
            <div className="h-px bg-[var(--border)]" />
            <div className="font-semibold">Sound &amp; Notifications</div>
            <RowRange id="setting-global-vol" label={`Global Alert Volume (${settings.globalVolume}%)`} min={0} max={100} value={settings.globalVolume} onChange={(v) => onUpdate('globalVolume', v)} />
            <RowToggle label="Play Sound on Notification" checked={settings.notifySound} onChange={(v) => onUpdate('notifySound', v)} />
            <RowRange id="setting-notify-dur" label={`Notification Duration (${settings.notifyDurationSec}s)`} min={2} max={10} value={settings.notifyDurationSec} onChange={(v) => onUpdate('notifyDurationSec', v)} />
            <div className="h-px bg-[var(--border)]" />
            <div className="flex flex-wrap gap-2">
              <button onClick={onResetGuide} className="rounded-lg bg-[var(--fg)] px-3 py-1.5 font-semibold text-slate-950">
                Reset Guide
              </button>
            </div>
          </>
        )}

        {section === 'music' && (
          <>
            <div className="text-sm font-bold">Music &amp; Bass-Reactive Lights</div>
            <RowToggle label="Enable Music Lights" checked={settings.lightsEnabled} onChange={(v) => onUpdate('lightsEnabled', v)} />
            <div className="flex flex-wrap items-center gap-1.5">
              {COLOR_MODES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => onUpdate('lightsColorMode', m.id)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] transition ${
                    settings.lightsColorMode === m.id ? 'border-white/40 bg-white/15 font-semibold text-[var(--fg)]' : 'border-white/10 text-[var(--fg-muted)] hover:bg-white/10'
                  }`}
                >
                  {m.label}
                </button>
              ))}
              {settings.lightsColorMode === 'custom' && (
                <input
                  type="color"
                  name="lightsCustomColor"
                  aria-label="Custom lights color"
                  value={settings.lightsCustomColor}
                  onChange={(e) => onUpdate('lightsCustomColor', e.target.value)}
                  className="color-well"
                />
              )}
            </div>
            <RowToggle label="Rotating Orbit Edge Light" checked={settings.lightsOrbitRing} onChange={(v) => onUpdate('lightsOrbitRing', v)} />
            <RowToggle label="Outer Bass Halo Glow" checked={settings.lightsOuterGlow} onChange={(v) => onUpdate('lightsOuterGlow', v)} />
            <RowToggle label="Perimeter Contour Bars" checked={settings.lightsBorderBars} onChange={(v) => onUpdate('lightsBorderBars', v)} />
            <RowToggle label="Ambient Breathing Wave" checked={settings.lightsWave} onChange={(v) => onUpdate('lightsWave', v)} />
            <RowToggle label="Mini Equalizer Next to Art" checked={settings.lightsMiniEq} onChange={(v) => onUpdate('lightsMiniEq', v)} />
            <RowToggle label="Spinning Circular Album Disc" checked={settings.lightsSpinRing} onChange={(v) => onUpdate('lightsSpinRing', v)} />
            <div className="h-px bg-[var(--border)]" />
            <div className="font-semibold">Lyrics &amp; SMTC</div>
            <RowToggle label="Enable Synced Lyrics (LRCLIB)" checked={settings.lyricsEnabled} onChange={(v) => onUpdate('lyricsEnabled', v)} />
            <RowToggle label="Auto-expand Lyrics Bar When Playing" checked={settings.lyricsAutoExpand} onChange={(v) => onUpdate('lyricsAutoExpand', v)} />
            <RowToggle label="Auto-Translate Lyrics Line" checked={settings.lyricsTranslationEnabled} onChange={(v) => onUpdate('lyricsTranslationEnabled', v)} />
            <RowToggle label="Auto-clean Stale SMTC Sessions" checked={settings.smtcAutoCleanup} onChange={(v) => onUpdate('smtcAutoCleanup', v)} />
            <RowRange id="setting-lyrics-offset" label={`Lyrics Offset (${settings.lyricsOffsetMs} ms)`} min={-5000} max={5000} value={settings.lyricsOffsetMs} onChange={(v) => onUpdate('lyricsOffsetMs', v)} />
            <div className="flex items-center justify-between">
              <span className="font-semibold">Player Whitelist (empty = all)</span>
              <button onClick={detectSessions} className="flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 hover:bg-white/10">
                <Radio className="h-3.5 w-3.5" /> Detect
              </button>
            </div>
            <div className="flex gap-1.5">
              <input
                name="musicWhitelistInput"
                value={wlInput}
                onChange={(e) => setWlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && wlInput.trim()) {
                    toggleInList('musicWhitelist', wlInput);
                    setWlInput('');
                  }
                }}
                placeholder="Add app name (e.g. Spotify)"
                className="capsule-input flex-1"
              />
              <button onClick={() => { if (wlInput.trim()) { toggleInList('musicWhitelist', wlInput); setWlInput(''); } }} className="rounded-lg bg-[var(--fg)] px-3 py-1 font-semibold text-slate-950">Add</button>
            </div>
            {settings.musicWhitelist.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {settings.musicWhitelist.map((w) => (
                  <button key={w} onClick={() => toggleInList('musicWhitelist', w)} className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] hover:bg-red-500/20">
                    {w} ×
                  </button>
                ))}
              </div>
            )}
            {sessions.length > 0 && (
              <div className="flex flex-col gap-1">
                {sessions.map((s) => {
                  const short = (s.appId || 'Unknown').split('!')[0];
                  return (
                    <div key={s.appId} className="flex items-center justify-between rounded-lg border border-white/10 px-2.5 py-1">
                      <span className="truncate">{short} — {s.title || (s.isPlaying ? 'Playing' : 'Idle')}</span>
                      <button onClick={() => toggleInList('musicWhitelist', short)} className="rounded bg-white/10 px-2 py-0.5 text-[10px]">Toggle</button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {section === 'weather' && (
          <>
            <div className="text-sm font-bold">Weather &amp; Network</div>
            <RowButtons
              label="Temperature Unit"
              value={settings.tempUnit}
              options={[['C', '°C'], ['F', '°F']]}
              onChange={(v) => onUpdate('tempUnit', v as Settings['tempUnit'])}
            />
            <RowButtons
              label="Location Priority"
              value={settings.weatherLocationPriority}
              options={[['ip', 'IP Auto'], ['custom', 'Custom City']]}
              onChange={(v) => onUpdate('weatherLocationPriority', v as Settings['weatherLocationPriority'])}
            />
            <div className="flex gap-1.5">
              <input
                name="weatherCitySearch"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') searchCity(); }}
                placeholder="Search city (empty = auto IP lookup)"
                className="capsule-input flex-1"
              />
              <button onClick={searchCity} disabled={searchingCity} className="flex items-center gap-1 rounded-lg bg-[var(--fg)] px-3 py-1 font-semibold text-slate-950">
                <Search className="h-3.5 w-3.5" /> {searchingCity ? '…' : 'Find'}
              </button>
            </div>
            {cityResults.map((c) => (
              <button
                key={`${c.name}-${c.latitude}-${c.longitude}`}
                onClick={() => selectCity({ city: `${c.name}${c.country ? `, ${c.country}` : ''}`, lat: c.latitude, lon: c.longitude })}
                className="flex justify-between rounded-lg border border-white/10 px-3 py-2 text-left hover:bg-white/10"
              >
                <span>{c.name}{c.country ? `, ${c.country}` : ''}</span>
                <span className="text-[10px] text-[var(--fg-dim)] tabular-nums">{c.latitude.toFixed(2)}, {c.longitude.toFixed(2)}</span>
              </button>
            ))}
            <button onClick={async () => { await onUpdate('weatherLocation', null); setCityQuery(''); onRefreshWeather(); }} className="self-start rounded-lg border border-white/10 px-3 py-1.5 hover:bg-white/10">
              Use Automatic Location
            </button>
            <div className="h-px bg-[var(--border)]" />
            <div className="flex items-center justify-between">
              <label htmlFor="setting-net-timeout">Request Timeout</label>
              <select
                id="setting-net-timeout"
                name="networkTimeoutMs"
                value={settings.networkTimeoutMs}
                onChange={(e) => onUpdate('networkTimeoutMs', Number(e.target.value))}
                className="capsule-input py-1"
              >
                <option value={5000}>5 s</option>
                <option value={10000}>10 s (Default)</option>
                <option value={15000}>15 s</option>
                <option value={20000}>20 s</option>
                <option value={30000}>30 s</option>
              </select>
            </div>
          </>
        )}

        {section === 'monitor' && (
          <>
            <div className="text-sm font-bold">System Monitor, OCR &amp; Translate</div>
            <div className="flex items-center justify-between">
              <label htmlFor="setting-mon-refresh">Monitor Refresh Interval</label>
              <select
                id="setting-mon-refresh"
                name="monitorRefreshMs"
                value={settings.monitorRefreshMs}
                onChange={(e) => onUpdate('monitorRefreshMs', Number(e.target.value))}
                className="capsule-input py-1"
              >
                <option value={1000}>1.0 s</option>
                <option value={1500}>1.5 s (Default)</option>
                <option value={2500}>2.5 s</option>
                <option value={5000}>5.0 s</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {([
                ['monitorCpuColor', 'CPU Bar'],
                ['monitorMemColor', 'Memory Bar'],
                ['monitorDiskColor', 'Disk Bar'],
              ] as const).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2">
                  <span>{label}</span>
                  <input
                    type="color"
                    name={key}
                    aria-label={label}
                    value={settings[key]}
                    onChange={(e) => onUpdate(key, e.target.value)}
                    className="color-well"
                  />
                </div>
              ))}
            </div>
            <div className="h-px bg-[var(--border)]" />
            <div className="font-semibold">OCR &amp; Translation Defaults</div>
            <div className="flex items-center justify-between">
              <label htmlFor="setting-ocr-lang">Default OCR Language</label>
              <input
                id="setting-ocr-lang"
                name="ocrDefaultLang"
                value={settings.ocrDefaultLang}
                onChange={(e) => onUpdate('ocrDefaultLang', e.target.value)}
                placeholder="auto or en-US"
                className="capsule-input w-32 text-center"
              />
            </div>
            <div className="flex items-center justify-between">
              <label htmlFor="setting-tr-src">Translate Source Default</label>
              <select id="setting-tr-src" name="translateDefaultSource" value={settings.translateDefaultSource} onChange={(e) => onUpdate('translateDefaultSource', e.target.value)} className="capsule-input py-1">
                {TRANS_LANGS.map(([c, l]) => <option key={c} value={c}>{l}</option>)}
              </select>
            </div>
            <div className="flex items-center justify-between">
              <label htmlFor="setting-tr-tgt">Translate Target Default</label>
              <select id="setting-tr-tgt" name="translateDefaultTarget" value={settings.translateDefaultTarget} onChange={(e) => onUpdate('translateDefaultTarget', e.target.value)} className="capsule-input py-1">
                {TRANS_LANGS.filter(([c]) => c !== 'auto').map(([c, l]) => <option key={c} value={c}>{l}</option>)}
              </select>
            </div>
          </>
        )}

        {section === 'clipboard' && (
          <>
            <div className="text-sm font-bold">Clipboard History &amp; URL Parser</div>
            <RowToggle label="Track Clipboard History" checked={settings.clipboardEnabled} onChange={(v) => onUpdate('clipboardEnabled', v)} />
            <RowRange id="setting-clip-limit" label={`Max Saved Records (${settings.clipboardLimit})`} min={20} max={200} value={settings.clipboardLimit} onChange={(v) => onUpdate('clipboardLimit', v)} />
            <RowToggle label="Auto-collapse after copying item" checked={settings.clipboardExitOnCopy} onChange={(v) => onUpdate('clipboardExitOnCopy', v)} />
            <RowToggle label="Mask Credit Cards & API Keys" checked={settings.sensitiveMask} onChange={(v) => onUpdate('sensitiveMask', v)} />
            <div className="h-px bg-[var(--border)]" />
            <RowToggle label="Clipboard URL Monitor (notify on URL copy)" checked={settings.clipboardUrlMonitor} onChange={(v) => onUpdate('clipboardUrlMonitor', v)} />
            <div className="font-semibold">Ignored URL Domains</div>
            <div className="flex gap-1.5">
              <input
                name="urlBlacklistInput"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && domainInput.trim()) {
                    toggleInList('urlBlacklist', domainInput);
                    setDomainInput('');
                  }
                }}
                placeholder="e.g. localhost"
                className="capsule-input flex-1"
              />
              <button onClick={() => { if (domainInput.trim()) { toggleInList('urlBlacklist', domainInput); setDomainInput(''); } }} className="rounded-lg bg-[var(--fg)] px-3 py-1 font-semibold text-slate-950">Add</button>
            </div>
            {settings.urlBlacklist.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {settings.urlBlacklist.map((d) => (
                  <button key={d} onClick={() => toggleInList('urlBlacklist', d)} className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] hover:bg-red-500/20">
                    {d} ×
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        {section === 'shortcuts' && (
          <>
            <div className="text-sm font-bold">Global Shortcuts</div>
            <div className="text-[11px] text-[var(--fg-dim)]">Click a box and press your key combo (e.g. Alt+Space, Ctrl+Shift+H). Click × to clear.</div>
            <div className="flex flex-col gap-1.5">
              {SHORTCUT_FIELDS.map((f) => {
                const isRec = recordingKey === f.key;
                const val = String(settings[f.key] || '');
                return (
                  <div key={f.key} className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-2">
                    <div className="min-w-0">
                      <div className="font-medium">{f.label}</div>
                      <div className="truncate text-[10px] text-[var(--fg-dim)]">{f.hint}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        onClick={() => setRecordingKey(isRec ? null : f.key)}
                        onKeyDown={(e) => {
                          if (!isRec) return;
                          e.preventDefault();
                          e.stopPropagation();
                          if (e.key === 'Escape') { setRecordingKey(null); return; }
                          const combo = formatHotkeyEvent(e);
                          if (combo) {
                            onUpdate(f.key, combo as never);
                            setRecordingKey(null);
                            onNotify('Shortcut Saved', `${f.label}: ${combo}`);
                          }
                        }}
                        className={`min-w-[116px] rounded-md border px-2.5 py-1 text-center font-mono text-[11px] transition ${
                          isRec ? 'border-white bg-white/20 text-white' : 'border-white/10 bg-white/[0.06] text-[var(--fg-muted)] hover:bg-white/10'
                        }`}
                      >
                        {isRec ? 'Press keys…' : val || 'Unassigned'}
                      </button>
                      <div className="flex w-5 shrink-0 justify-center">
                        {val && (
                          <button
                            aria-label={`Clear ${f.label} shortcut`}
                            onClick={() => onUpdate(f.key, '' as never)}
                            className="rounded p-1 text-[var(--fg-dim)] hover:bg-white/10 hover:text-[var(--fg)]"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {section === 'about' && (
          <>
            <div className="flex items-center gap-3">
              <img src="assets/capsule_logo.png" alt="Capsule" className="h-12 w-12 rounded-full" />
              <div>
                <div className="text-base font-bold">Capsule</div>
                <div className="text-[11px] text-[var(--fg-muted)]">Version 2.0.0</div>
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-black/40 p-3 text-[11px] leading-relaxed text-[var(--fg-muted)]">
              Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207).<br />
              Licensed under the MIT License.
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button onClick={() => invoke('open_data_dir')} className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 hover:bg-white/10">
                <FolderOpen className="h-3.5 w-3.5" /> Open Data Folder
              </button>
              <button onClick={() => invoke('restart_app')} className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 hover:bg-white/10">
                <RotateCcw className="h-3.5 w-3.5" /> Restart Capsule
              </button>
              <button onClick={() => invoke('quit_app')} className="flex items-center gap-1.5 rounded-lg border border-red-400/40 bg-red-500/20 px-3 py-1.5 text-red-300 hover:bg-red-500/30">
                <Power className="h-3.5 w-3.5" /> Quit Capsule
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function RowToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  const safeName = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <span>{label}</span>
      <input name={safeName} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
    </label>
  );
}

function RowRange({ id, label, min, max, value, onChange }: { id?: string; label: string; min: number; max: number; value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="flex justify-between">
        <span>{label}</span>
      </label>
      <input id={id} name={id} type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
    </div>
  );
}

function RowButtons({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<[string, string]>;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span>{label}</span>
      <div className="flex gap-1.5">
        {options.map(([id, text]) => (
          <button
            key={id}
            onClick={() => onChange(id)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] transition ${
              value === id ? 'border-white/40 bg-white/15 font-semibold text-[var(--fg)]' : 'border-white/10 text-[var(--fg-muted)] hover:bg-white/10'
            }`}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
