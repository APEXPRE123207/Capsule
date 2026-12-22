/*
 * eIsland -     /eIsland
      
 * Copyright (C) 2026 pyisland.com
 * Licensed under the GNU General Public License, version 3 or later.
 */

import type { SyncedLyricLine } from '../../../../../../store/types';
import type { TranslationLyricsResult } from '../../../../../../api/lyrics/lrcApi';

import type { SongLyricBlock } from '../types/songTypes';

export default function buildSongLyricBlocks(lyrics: SyncedLyricLine[] | null, translation: TranslationLyricsResult | null): SongLyricBlock[] {
  const blocks: SongLyricBlock[] = [];
  (lyrics ?? []).forEach((line) => {
    if (!line.text.trim()) return;
    const previous = blocks.at(-1);
    if (previous?.time_ms === line.time_ms) {
      previous.text += `\n${line.text}`;

      delete previous.syllables;
    } else blocks.push({ ...line, translation: '' });
  });
  const translated = translation?.status === 'available' ? translation.lines : null;
  if (!translated?.length) return blocks;
  let cursor = 0;
  return blocks.map((block, index) => {
    const end = blocks[index + 1]?.time_ms ?? Infinity;
    const texts: string[] = [];
    while (cursor < translated.length && translated[cursor].time_ms < end) {
      const line = translated[cursor++];
      const text = line.text.trim();
      if (line.time_ms >= block.time_ms && text && !block.text.split('\n').includes(text)) texts.push(text);
    }
    return { ...block, translation: texts.join('\n') };
  });
}
