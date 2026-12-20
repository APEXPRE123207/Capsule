

import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useIslandStore from '../../../../../../store/slices';
import { getDayName } from '../../../../../../utils/timeUtils';
import { findCurrentIndex, sliceNearby } from '../utils/songUtils';
import type { UseSongTabReturn } from '../types/songTypes';

export function useSongTab(): UseSongTabReturn {
  const { t } = useTranslation();
  const isMusicPlaying = useIslandStore((state) => state.isMusicPlaying);
  const isPlaying = useIslandStore((state) => state.isPlaying);
  const mediaInfo = useIslandStore((state) => state.mediaInfo);
  const syncedLyrics = useIslandStore((state) => state.syncedLyrics);
  const lyricsLoading = useIslandStore((state) => state.lyricsLoading);
  const coverImage = useIslandStore((state) => state.coverImage);
  const dominantColor = useIslandStore((state) => state.dominantColor);
  const weather = useIslandStore((state) => state.weather);
  const countdown = useIslandStore((state) => state.countdown);
  const timerData = useIslandStore((state) => state.timerData);
  const currentPositionMs = useIslandStore((state) => state.currentPositionMs);

  const [now, setNow] = useState(new Date());
  const [karaokeEnabled, setKaraokeEnabled] = useState(false);

  useEffect(() => {
    window.api?.musicLyricsKaraokeGet().then(setKaraokeEnabled).catch(() => { });
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const currentIdx = useMemo(() => {
    if (!syncedLyrics || syncedLyrics.length === 0) return -1;
    return findCurrentIndex(syncedLyrics, currentPositionMs);
  }, [syncedLyrics, currentPositionMs]);

  const handlePlayPause = () => window.api?.mediaPlayPause();
  const handlePrev = () => window.api?.mediaPrev();
  const handleNext = () => window.api?.mediaNext();

  const timerRunning = timerData.state === 'running' || timerData.state === 'paused';
  const timerMM = Math.floor(timerData.remainingSeconds / 60).toString().padStart(2, '0');
  const timerSS = (timerData.remainingSeconds % 60).toString().padStart(2, '0');
  const dayName = t(`songTab.time.weekdays.${now.getDay()}`, { defaultValue: getDayName(now) });

  const hasLyrics = syncedLyrics && syncedLyrics.length > 0 && !lyricsLoading;
  const isIntro = hasLyrics && currentIdx < 0;
  const lines = useMemo(
    () => (hasLyrics && !isIntro ? sliceNearby(syncedLyrics!, currentIdx) : []),
    [hasLyrics, isIntro, syncedLyrics, currentIdx],
  );

  const currentLine = useMemo(
    () => (hasLyrics && !isIntro && currentIdx >= 0 && syncedLyrics ? syncedLyrics[currentIdx] : null),
    [hasLyrics, isIntro, currentIdx, syncedLyrics],
  );
  const hasSyllables = Boolean(
    currentLine && currentLine.syllables && currentLine.syllables.length > 0,
  );

  return {
    isMusicPlaying,
    isPlaying,
    mediaInfo,
    syncedLyrics,
    lyricsLoading,
    coverImage,
    dominantColor,
    weather,
    countdown,
    currentPositionMs,
    now,
    karaokeEnabled,
    timerRunning,
    timerMM,
    timerSS,
    dayName,
    hasLyrics,
    isIntro,
    lines,
    currentLine,
    hasSyllables,
    handlePlayPause,
    handlePrev,
    handleNext,
  };
}
