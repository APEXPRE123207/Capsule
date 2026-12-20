

import { useEffect, useState } from 'react';
import { MUSIC_OUTER_GLOW_EFFECT_STORE_KEY } from '../config/lyricsConstants';

interface UseLyricsSettingsResult {
  lyricsEnabled: boolean;
  karaokeEnabled: boolean;
  clockEnabled: boolean;
  musicOuterGlowEffectEnabled: boolean;
  calibrateEnabled: boolean;
  calibrateDelaySec: number;
}

export function useLyricsSettings(): UseLyricsSettingsResult {
  const [lyricsEnabled, setLyricsEnabled] = useState(true);
  const [karaokeEnabled, setKaraokeEnabled] = useState(false);
  const [clockEnabled, setClockEnabled] = useState(true);
  const [musicOuterGlowEffectEnabled, setMusicOuterGlowEffectEnabled] = useState(true);
  const [calibrateEnabled, setCalibrateEnabled] = useState(true);
  const [calibrateDelaySec, setCalibrateDelaySec] = useState(20);

  useEffect(() => {
    window.api?.musicLyricsEnabledGet().then(setLyricsEnabled).catch(() => { });
    window.api?.musicLyricsKaraokeGet().then(setKaraokeEnabled).catch(() => { });
    window.api?.musicLyricsClockGet().then(setClockEnabled).catch(() => { });
    window.api?.musicLyricsCalibrateEnabledGet().then(setCalibrateEnabled).catch(() => { });
    window.api?.musicLyricsCalibrateDelayGet().then(setCalibrateDelaySec).catch(() => { });

    const handler = (event: Event): void => {
      const detail = (event as CustomEvent<{ channel?: unknown; value?: unknown }>).detail;
      if (detail?.channel === 'music:lyrics-enabled' && typeof detail.value === 'boolean') {
        setLyricsEnabled(detail.value);
      }
      if (detail?.channel === 'music:lyrics-karaoke' && typeof detail.value === 'boolean') {
        setKaraokeEnabled(detail.value);
      }
    };
    window.addEventListener('island:setting-changed', handler);
    return () => window.removeEventListener('island:setting-changed', handler);
  }, []);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(MUSIC_OUTER_GLOW_EFFECT_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (typeof value === 'boolean') setMusicOuterGlowEffectEnabled(value);
    }).catch(() => { });

    const handler = (e: Event): void => {
      if (cancelled) return;
      const val = (e as CustomEvent).detail;
      if (typeof val === 'boolean') setMusicOuterGlowEffectEnabled(val);
    };
    window.addEventListener('music-outer-glow-effect-changed', handler);

    return () => {
      cancelled = true;
      window.removeEventListener('music-outer-glow-effect-changed', handler);
    };
  }, []);

  return { lyricsEnabled, karaokeEnabled, clockEnabled, musicOuterGlowEffectEnabled, calibrateEnabled, calibrateDelaySec };
}
