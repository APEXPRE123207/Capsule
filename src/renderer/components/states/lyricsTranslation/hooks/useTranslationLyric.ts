

import { useMemo } from 'react';
import type { LyricLine } from '../../../../api/lyrics/lrcApi';
import { findCurrentIndex } from '../../lyrics/utils/findCurrentIndex';

export function useTranslationLyric(
  translationLines: LyricLine[] | null,
  currentIdx: number,
  currentPositionMs: number,
): string {
  return useMemo(() => {
    if (!translationLines || translationLines.length === 0 || currentIdx < 0) return '';
    const tIdx = findCurrentIndex(translationLines, currentPositionMs);
    return tIdx >= 0 ? translationLines[tIdx].text : '';
  }, [translationLines, currentIdx, currentPositionMs]);
}
