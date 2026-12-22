/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
  
 *
      
 * Copyright (C) 2026 pyisland.com
 *
   [](https://github.com/  APEX)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 */

/**
 * @file TrayMusicSeekBar.tsx
       
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { estimatePlaybackPosition, formatPlaybackTime } from '../utils/trayPlayback';
import type { ChangeEvent, CSSProperties, ReactElement } from 'react';
import type { TrayNowPlaying } from '../types';

const TICK_INTERVAL_MS = 250;

interface TrayMusicSeekBarProps {

  nowPlaying: TrayNowPlaying;

  active: boolean;

  onSeek: (positionMs: number) => void;
}

export function TrayMusicSeekBar({ nowPlaying, active, onSeek }: TrayMusicSeekBarProps): ReactElement {
  const { t } = useTranslation();
  const [now, setNow] = useState(() => Date.now());
  const [dragPositionMs, setDragPositionMs] = useState<number | null>(null);
  const sliderRef = useRef<HTMLInputElement | null>(null);

  const ticking = active && nowPlaying.isPlaying && nowPlaying.playbackRate > 0;
  useEffect(() => {
    if (!ticking) return undefined;
    const tick = (): void => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, TICK_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [ticking]);

  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return undefined;
    const handleCommit = (): void => {
      onSeek(Math.round(Number(slider.value)));
      setDragPositionMs(null);
    };
    slider.addEventListener('change', handleCommit);
    return () => slider.removeEventListener('change', handleCommit);
  }, [onSeek]);

  const handleDrag = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setDragPositionMs(Number(event.currentTarget.value));
  }, []);

  const { durationMs } = nowPlaying;
  const positionMs = dragPositionMs ?? estimatePlaybackPosition(nowPlaying, now);
  const positionText = formatPlaybackTime(positionMs);
  const durationText = formatPlaybackTime(durationMs);

  return (
    <div className="tray-music-seek">
      <span className="tray-music-seek-time">{positionText}</span>
      <input ref={sliderRef} className="tray-music-seek-slider" type="range" min={0} max={durationMs} step="any" value={positionMs}
        aria-label={t('tray.music.seek')} aria-valuetext={t('tray.music.seekValue', { position: positionText, duration: durationText })}
        style={{ '--tray-seek-progress': `${(positionMs / durationMs) * 100}%` } as CSSProperties} onChange={handleDrag} />
      <span className="tray-music-seek-time tray-music-seek-time-total">{durationText}</span>
    </div>
  );
}
