

import { VISIBLE_LINES } from '../config/songConfig';
import type { SyncedLyricLine, SyncedLyricSyllable } from '../../../../../../store/types';
import type { LyricSliceLine, Translate } from '../types/songTypes';

export function findCurrentIndex(lyrics: SyncedLyricLine[], posMs: number): number {
  if (lyrics.length === 0 || posMs < lyrics[0].time_ms) return -1;
  let lo = 0;
  let hi = lyrics.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (lyrics[mid].time_ms <= posMs) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

export function sliceNearby(
  lyrics: SyncedLyricLine[],
  idx: number,
): LyricSliceLine[] {
  const half = Math.floor(VISIBLE_LINES / 2);
  const result: LyricSliceLine[] = [];
  for (let offset = -half; offset <= half; offset++) {
    const i = idx + offset;
    if (i >= 0 && i < lyrics.length) {
      result.push({ text: lyrics[i].text, isCurrent: offset === 0, key: `${i}` });
    } else {
      result.push({ text: '', isCurrent: false, key: `pad_${offset}` });
    }
  }
  return result;
}

export function getSyllableProgress(syllable: SyncedLyricSyllable, lineStartMs: number, posMs: number): number {
  const sylStart = lineStartMs + syllable.start_offset_ms;
  const sylEnd = sylStart + syllable.duration_ms;
  if (posMs >= sylEnd) return 1;
  if (posMs > sylStart && syllable.duration_ms > 0) return (posMs - sylStart) / syllable.duration_ms;
  return 0;
}

export function formatCountdownRemaining(targetDate: string, t: Translate): string {
  const diff = new Date(targetDate).getTime() - Date.now();
  if (diff <= 0) return t('songTab.countdown.expired', { defaultValue: 'Expired' });
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (d > 0) return t('songTab.countdown.dayHour', { defaultValue: '{{days}}d {{hours}}h', days: d, hours: h });
  if (h > 0) return t('songTab.countdown.hourMinute', { defaultValue: '{{hours}}h {{minutes}}m', hours: h, minutes: m });
  return t('songTab.countdown.minute', { defaultValue: '{{minutes}}m', minutes: m });
}
