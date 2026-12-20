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
 * @file useKaraokeScrollProgress.ts
       
 */

import type { SyncedLyricLine } from '../../../../store/types';

export function useKaraokeScrollProgress(
  karaokeEnabled: boolean,
  currentLine: SyncedLyricLine | null,
  hasSyllables: boolean,
  isIntro: boolean,
  currentPositionMs: number,
): number | undefined {
  if (!karaokeEnabled || !hasSyllables || !currentLine || isIntro) return undefined;

  const karaokeLineDurationMs = currentLine.syllables?.reduce(
    (duration, syllable) => Math.max(duration, syllable.start_offset_ms + syllable.duration_ms),
    0,
  ) ?? 0;
  if (karaokeLineDurationMs <= 0) return undefined;

  const karaokeLinearScrollProgress = Math.min(
    1,
    Math.max(0, (currentPositionMs - currentLine.time_ms) / (karaokeLineDurationMs * 0.85)),
  );

  return karaokeLinearScrollProgress ** 2 * (3 - 2 * karaokeLinearScrollProgress);
}
