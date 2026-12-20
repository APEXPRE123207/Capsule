/*
 * Capsule - Dynamic Island for Windows.
 */

/**
 * @file useMusicLights.ts
 * @description Tracks light effect settings and samples real-time system audio peak into CSS variables.
 */

import { useEffect, useState } from 'react';
import {
  MUSIC_LIGHTS_CHANGED_EVENT,
  MUSIC_LIGHT_COLOR_MODE_STORE_KEY,
  MUSIC_LIGHT_EFFECT_STORE_KEY,
  normalizeLightColorMode,
  normalizeLightEffectMode,
  readInitialLightColorMode,
  readInitialLightEffect,
  type MusicLightColorMode,
  type MusicLightEffectMode,
} from '../../utils/musicLights';

export interface MusicLightsState {
  effectMode: MusicLightEffectMode;
  colorMode: MusicLightColorMode;
  showOrbit: boolean;
  showBassGlow: boolean;
  showAmbientWave: boolean;
  showEqualizer: boolean;
}

/** Subscribes to persisted light mode and color preferences. */
export function useMusicLightSettings(): MusicLightsState {
  const [effectMode, setEffectMode] = useState<MusicLightEffectMode>(readInitialLightEffect);
  const [colorMode, setColorMode] = useState<MusicLightColorMode>(readInitialLightColorMode);

  useEffect(() => {
    let cancelled = false;
    window.api?.storeRead?.(MUSIC_LIGHT_EFFECT_STORE_KEY).then((v) => {
      if (!cancelled && v !== null && v !== undefined) {
        const next = normalizeLightEffectMode(v);
        setEffectMode(next);
        try { localStorage.setItem(MUSIC_LIGHT_EFFECT_STORE_KEY, next); } catch { /* ignore */ }
      }
    }).catch(() => {});
    window.api?.storeRead?.(MUSIC_LIGHT_COLOR_MODE_STORE_KEY).then((v) => {
      if (!cancelled && v !== null && v !== undefined) {
        const next = normalizeLightColorMode(v);
        setColorMode(next);
        try { localStorage.setItem(MUSIC_LIGHT_COLOR_MODE_STORE_KEY, next); } catch { /* ignore */ }
      }
    }).catch(() => {});

    const onLocal = (event: Event): void => {
      const detail = (event as CustomEvent<{ effectMode?: unknown; colorMode?: unknown }>).detail;
      if (!detail) return;
      if (detail.effectMode !== undefined) setEffectMode(normalizeLightEffectMode(detail.effectMode));
      if (detail.colorMode !== undefined) setColorMode(normalizeLightColorMode(detail.colorMode));
    };
    const unsubscribeStore = window.api?.onSettingsChanged?.((channel: string, value: unknown) => {
      if (channel === `store:${MUSIC_LIGHT_EFFECT_STORE_KEY}`) setEffectMode(normalizeLightEffectMode(value));
      if (channel === `store:${MUSIC_LIGHT_COLOR_MODE_STORE_KEY}`) setColorMode(normalizeLightColorMode(value));
    });
    window.addEventListener(MUSIC_LIGHTS_CHANGED_EVENT, onLocal);

    return () => {
      cancelled = true;
      window.removeEventListener(MUSIC_LIGHTS_CHANGED_EVENT, onLocal);
      unsubscribeStore?.();
    };
  }, []);

  return {
    effectMode,
    colorMode,
    showOrbit: effectMode === 'all' || effectMode === 'orbit',
    showBassGlow: effectMode === 'all' || effectMode === 'bass-glow',
    showAmbientWave: effectMode === 'all' || effectMode === 'ambient-wave',
    showEqualizer: effectMode === 'all' || effectMode === 'equalizer',
  };
}

/**
 * Samples real-time system audio peak via Rust Core Audio (`system:audio-peak:get`)
 * only while music is playing and a reactive effect is active.
 * Writes directly to CSS custom properties for zero React re-renders per frame.
 */
export function useAudioReactiveCss(active: boolean): void {
  useEffect(() => {
    const root = document.documentElement;
    const resetVars = (): void => {
      root.style.setProperty('--audio-bass', '0');
      for (let i = 1; i <= 5; i += 1) {
        root.style.setProperty(`--audio-bar-${i}`, '0.18');
      }
    };

    if (!active) {
      resetVars();
      return undefined;
    }

    let stopped = false;
    let inFlight = false;
    let smoothedBass = 0;
    let phase = 0;
    const bars = [0.18, 0.18, 0.18, 0.18, 0.18];
    const barMultipliers = [0.85, 1.15, 1.35, 1.05, 0.8];
    const barOffsets = [0.0, 1.3, 2.5, 3.8, 5.1];

    const intervalId = window.setInterval(() => {
      if (stopped || inFlight || document.hidden) return;
      inFlight = true;
      window.desktop.invoke<number>('system:audio-peak:get')
        .then((raw) => {
          const peak = typeof raw === 'number' && Number.isFinite(raw) ? Math.max(0, Math.min(1, raw)) : 0;
          // Slight boost so normal Spotify volume levels look expressive and dynamic.
          const boosted = Math.min(1, Math.pow(peak, 0.72) * 1.18);
          // Fast attack, smooth natural release envelope.
          const factor = boosted > smoothedBass ? 0.58 : 0.22;
          smoothedBass += (boosted - smoothedBass) * factor;
          phase += 0.28 + smoothedBass * 0.45;

          root.style.setProperty('--audio-bass', smoothedBass.toFixed(3));
          for (let i = 0; i < 5; i += 1) {
            const wave = 0.65 + 0.35 * Math.sin(phase + barOffsets[i]);
            const target = Math.max(0.16, Math.min(1, 0.14 + smoothedBass * barMultipliers[i] * wave));
            bars[i] += (target - bars[i]) * (target > bars[i] ? 0.62 : 0.28);
            root.style.setProperty(`--audio-bar-${i + 1}`, bars[i].toFixed(3));
          }
        })
        .catch(() => {})
        .finally(() => { inFlight = false; });
    }, 45);

    return () => {
      stopped = true;
      window.clearInterval(intervalId);
      resetVars();
    };
  }, [active]);
}
