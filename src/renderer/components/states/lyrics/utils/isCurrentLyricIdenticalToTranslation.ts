

import type { SyncedLyricLine } from '../../../../store/types';
import type { TranslationLyricsResult } from '../../../../api/lyrics/lrcApi';
import { findCurrentIndex } from './findCurrentIndex';

export function isCurrentLyricIdenticalToTranslation(
  syncedLyrics: SyncedLyricLine[] | null,
  translationLyrics: TranslationLyricsResult | null,
  currentPositionMs: number,
): boolean {
  if (!syncedLyrics || !translationLyrics || translationLyrics.status !== 'available') return false;
  const tLines = translationLyrics.lines;
  if (!tLines || tLines.length === 0) return false;
  const origIdx = findCurrentIndex(syncedLyrics, currentPositionMs);
  if (origIdx < 0) return false;
  const tIdx = findCurrentIndex(tLines, currentPositionMs);
  if (tIdx < 0) return false;
  return syncedLyrics[origIdx].text === tLines[tIdx].text;
}
