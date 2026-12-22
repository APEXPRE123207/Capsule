

import { useMemo } from 'react';
import type { SyncedLyricLine } from '../../../../store/types';
import { findCurrentIndex } from '../utils/findCurrentIndex';

interface UseCurrentLyricResult {
  currentIdx: number;
  hasLyrics: boolean;
  isIntro: boolean;
  currentLine: SyncedLyricLine | null;
  currentText: string;
  hasSyllables: boolean;
}

export function useCurrentLyric(
  syncedLyrics: SyncedLyricLine[] | null,
  lyricsLoading: boolean,
  currentPositionMs: number,
): UseCurrentLyricResult {
  const hasLyrics = Boolean(syncedLyrics && syncedLyrics.length > 0 && !lyricsLoading);

  const currentIdx = useMemo(() => {
    if (!syncedLyrics || syncedLyrics.length === 0) return -1;
    return findCurrentIndex(syncedLyrics, currentPositionMs);
  }, [syncedLyrics, currentPositionMs]);

  const isIntro = hasLyrics && currentIdx < 0;

  const currentLine = useMemo(() => {
    if (!hasLyrics || isIntro) return null;
    if (currentIdx >= 0 && syncedLyrics && currentIdx < syncedLyrics.length) {
      return syncedLyrics[currentIdx];
    }
    return null;
  }, [hasLyrics, isIntro, currentIdx, syncedLyrics]);

  const currentText = currentLine?.text ?? '';

  const hasSyllables = Boolean(
    currentLine && currentLine.syllables && currentLine.syllables.length > 0,
  );

  return { currentIdx, hasLyrics, isIntro, currentLine, currentText, hasSyllables };
}
