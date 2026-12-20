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
 * @file LyricsProgress.tsx
       
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import useIslandStore from '../../../../../../store/slices';
import { usePendingSeek } from '../../../../../hooks/usePendingSeek';
import { useCurrentLyric } from '../../../../lyrics/hooks/useCurrentLyric';
import { formatProgressTime } from '../utils/lyricUtils';
import type { ChangeEvent, CSSProperties, ReactElement } from 'react';

interface LyricsProgressProps {

  onShowInfo: () => void;
}

export function LyricsProgress({ onShowInfo }: LyricsProgressProps): ReactElement {
  const { t } = useTranslation();
  const { currentPositionMs, currentDurationMs, syncedLyrics, lyricsLoading, title, artist } = useIslandStore(useShallow((store) => ({
    currentPositionMs: store.currentPositionMs,
    currentDurationMs: store.currentDurationMs,
    syncedLyrics: store.syncedLyrics,
    lyricsLoading: store.lyricsLoading,
    title: store.mediaInfo.title,
    artist: store.mediaInfo.artist,
  })));
  const trackKey = `${title}\n${artist}`;
  const { pendingSeek, commitSeek } = usePendingSeek(trackKey);
  const [dragPositionMs, setDragPositionMs] = useState<number | null>(null);
  const sliderRef = useRef<HTMLInputElement | null>(null);

  useLayoutEffect(() => {
    setDragPositionMs(null);
  }, [trackKey]);


  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return undefined;
    const handleCommit = (): void => {
      commitSeek(Math.round(Number(slider.value)));
      setDragPositionMs(null);
    };
    slider.addEventListener('change', handleCommit);
    return () => slider.removeEventListener('change', handleCommit);
  }, [commitSeek]);

  const handleDrag = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setDragPositionMs(Number(event.currentTarget.value));
  }, []);

  const positionMs = Math.min(currentDurationMs, dragPositionMs ?? pendingSeek?.targetMs ?? currentPositionMs);
  const positionText = formatProgressTime(positionMs);
  const durationText = formatProgressTime(currentDurationMs);

  const { currentText: lyricText } = useCurrentLyric(syncedLyrics, lyricsLoading, positionMs);
  const showInfoLabel = t('hover.music.showInfo', { defaultValue: 'Show song info' });


  return (
    <div className="lrc-progress">
      <input key={trackKey} ref={sliderRef} className="lrc-progress-slider" type="range" min={0} max={currentDurationMs} step="any" value={positionMs}
        aria-label={t('hover.music.seek', { defaultValue: 'Playback position' })}
        aria-valuetext={t('hover.music.seekValue', { defaultValue: '{{position}} / {{duration}}', position: positionText, duration: durationText })}
        style={{ '--lrc-progress': `${(positionMs / currentDurationMs) * 100}%` } as CSSProperties} onChange={handleDrag} />

      <button type="button" className="lrc-progress-times" onClick={onShowInfo} aria-label={showInfoLabel} title={showInfoLabel}>
        <span className="lrc-progress-time">{`${positionText} - ${durationText}`}</span>
        <span className="lrc-progress-lyric">{lyricText}</span>
      </button>
    </div>
  );
}
