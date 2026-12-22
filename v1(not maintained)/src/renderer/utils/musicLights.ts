/*
 * Capsule - Dynamic Island for Windows.
 */



export type MusicLightEffectMode =
  | 'all'
  | 'border-bars'
  | 'bass-glow'
  | 'orbit'
  | 'ambient-wave'
  | 'equalizer'
  | 'off';

export type MusicLightColorMode = 'album' | 'capsule' | 'rainbow' | 'white';

export const MUSIC_LIGHT_EFFECT_STORE_KEY = 'capsule-music-light-effect';
export const MUSIC_LIGHT_COLOR_MODE_STORE_KEY = 'capsule-music-light-color-mode';
export const MUSIC_OUTER_GLOW_LEGACY_KEY = 'music-outer-glow-effect-enabled';
export const MUSIC_LIGHTS_CHANGED_EVENT = 'capsule-music-lights-changed';

export const DEFAULT_MUSIC_LIGHT_EFFECT: MusicLightEffectMode = 'all';
export const DEFAULT_MUSIC_LIGHT_COLOR_MODE: MusicLightColorMode = 'album';

export const MUSIC_LIGHT_EFFECT_OPTIONS: ReadonlyArray<{
  value: MusicLightEffectMode;
  label: string;
  desc: string;
}> = [
    { value: 'all', label: 'All Effects', desc: 'Border glow + orbit ring + ambient wave + equalizer' },
    { value: 'border-bars', label: 'Border Bars', desc: 'Live sound bars dancing all around the island border' },
    { value: 'bass-glow', label: 'Bass Glow', desc: 'Border lights up and pulses with the song bass' },
    { value: 'orbit', label: 'Orbit Ring', desc: 'Classic circling light streak that flares on beats' },
    { value: 'ambient-wave', label: 'Ambient Wave', desc: 'Soft breathing glow inside the island body' },
    { value: 'equalizer', label: 'Mini Equalizer', desc: '5-bar equalizer next to the album art' },
    { value: 'off', label: 'Off', desc: 'No music light effects' },
  ];

export const MUSIC_LIGHT_COLOR_OPTIONS: ReadonlyArray<{
  value: MusicLightColorMode;
  label: string;
  swatch: string;
}> = [
    { value: 'album', label: 'Album Color', swatch: 'linear-gradient(135deg, #f97316, #ec4899)' },
    { value: 'capsule', label: 'Capsule Neon', swatch: 'linear-gradient(135deg, #c084fc, #4f6eff, #22d3ee)' },
    { value: 'rainbow', label: 'Spectrum', swatch: 'linear-gradient(135deg, #ef4444, #f59e0b, #10b981, #3b82f6, #a855f7)' },
    { value: 'white', label: 'Pure White', swatch: 'linear-gradient(135deg, #ffffff, #cbd5e1)' },
  ];

export function normalizeLightEffectMode(value: unknown): MusicLightEffectMode {
  if (
    value === 'all'
    || value === 'border-bars'
    || value === 'bass-glow'
    || value === 'orbit'
    || value === 'ambient-wave'
    || value === 'equalizer'
    || value === 'off'
  ) {
    return value;
  }
  return DEFAULT_MUSIC_LIGHT_EFFECT;
}

export function normalizeLightColorMode(value: unknown): MusicLightColorMode {
  if (value === 'album' || value === 'capsule' || value === 'rainbow' || value === 'white') {
    return value;
  }
  return DEFAULT_MUSIC_LIGHT_COLOR_MODE;
}

export function persistMusicLightEffect(mode: MusicLightEffectMode): void {
  try { localStorage.setItem(MUSIC_LIGHT_EFFECT_STORE_KEY, mode); } catch { /* ignore */ }
  window.api?.storeWrite?.(MUSIC_LIGHT_EFFECT_STORE_KEY, mode).catch(() => { });
  window.api?.settingsPreview?.(`store:${MUSIC_LIGHT_EFFECT_STORE_KEY}`, mode).catch(() => { });
  const enabled = mode !== 'off';
  window.api?.storeWrite?.(MUSIC_OUTER_GLOW_LEGACY_KEY, enabled).catch(() => { });
  window.api?.settingsPreview?.(`store:${MUSIC_OUTER_GLOW_LEGACY_KEY}`, enabled).catch(() => { });
  window.dispatchEvent(new CustomEvent('music-outer-glow-effect-changed', { detail: enabled }));
  window.dispatchEvent(new CustomEvent(MUSIC_LIGHTS_CHANGED_EVENT, { detail: { effectMode: mode } }));
}

export function persistMusicLightColorMode(mode: MusicLightColorMode): void {
  try { localStorage.setItem(MUSIC_LIGHT_COLOR_MODE_STORE_KEY, mode); } catch { /* ignore */ }
  window.api?.storeWrite?.(MUSIC_LIGHT_COLOR_MODE_STORE_KEY, mode).catch(() => { });
  window.api?.settingsPreview?.(`store:${MUSIC_LIGHT_COLOR_MODE_STORE_KEY}`, mode).catch(() => { });
  window.dispatchEvent(new CustomEvent(MUSIC_LIGHTS_CHANGED_EVENT, { detail: { colorMode: mode } }));
}

export function readInitialLightEffect(): MusicLightEffectMode {
  try {
    const raw = localStorage.getItem(MUSIC_LIGHT_EFFECT_STORE_KEY);
    if (raw) return normalizeLightEffectMode(raw);
  } catch { /* ignore */ }
  return DEFAULT_MUSIC_LIGHT_EFFECT;
}

export function readInitialLightColorMode(): MusicLightColorMode {
  try {
    const raw = localStorage.getItem(MUSIC_LIGHT_COLOR_MODE_STORE_KEY);
    if (raw) return normalizeLightColorMode(raw);
  } catch { /* ignore */ }
  return DEFAULT_MUSIC_LIGHT_COLOR_MODE;
}
