

import type { LyricLine, TranslationLyricsResult } from './types';
import { parseSyncedLrc } from './helpers';

export function unsupportedTranslationLyrics(): TranslationLyricsResult {
  return { status: 'unsupported', lines: null };
}

export function missingTranslationLyrics(): TranslationLyricsResult {
  return { status: 'not-provided', lines: null };
}

export function unresolvedTranslationLyrics(): TranslationLyricsResult {
  return { status: 'not-fetched', lines: null };
}

export function parseTranslationLyrics(raw: string | null | undefined): TranslationLyricsResult {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return missingTranslationLyrics();
  }

  const lines: LyricLine[] = parseSyncedLrc(raw);
  return lines.length > 0
    ? { status: 'available', lines }
    : unresolvedTranslationLyrics();
}