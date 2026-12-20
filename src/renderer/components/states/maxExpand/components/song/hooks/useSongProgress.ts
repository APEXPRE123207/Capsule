

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ChangeEvent } from 'react';
import type { SongProgressOptions, SongProgressResult } from '../types/songTypes';

export default function useSongProgress(options: SongProgressOptions): SongProgressResult {
  const { trackKey, canSeek, currentDurationMs, positionMs, commitSeek } = options;
  const [dragPositionMs, setDragPositionMs] = useState<number | null>(null);
  const sliderRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    setDragPositionMs(null);
  }, [trackKey, canSeek]);

  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return undefined;
    
    const handleCommit = (): void => {
      if (canSeek) commitSeek(Math.min(currentDurationMs, Math.max(0, Math.round(Number(slider.value)))));
      setDragPositionMs(null);
    };
    slider.addEventListener('change', handleCommit);
    return () => slider.removeEventListener('change', handleCommit);
  }, [trackKey, canSeek, commitSeek, currentDurationMs]);

  const handlePreview = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setDragPositionMs(Number(event.currentTarget.value));
  }, []);
  const durationMs = canSeek ? currentDurationMs : 0;
  const displayPositionMs = canSeek ? Math.min(durationMs, Math.max(0, dragPositionMs ?? positionMs)) : 0;
  return { sliderRef, handlePreview, durationMs, displayPositionMs, progressPercent: durationMs > 0 ? displayPositionMs / durationMs * 100 : 0 };
}
