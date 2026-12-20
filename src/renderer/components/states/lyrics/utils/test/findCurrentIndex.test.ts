



import { describe, expect, it } from 'vitest';
import { findCurrentIndex } from '../findCurrentIndex';
import type { SyncedLyricLine } from '../../../../../store/types';
const lyrics: SyncedLyricLine[] = [100, 200, 300, 400].map((timeMs) => ({ time_ms: timeMs, text: 'line' }));
describe('current lyric binary search', () => {
  it('空列表与起点前返回-1', () => {
    expect(findCurrentIndex([], 0)).toBe(-1);
    expect(findCurrentIndex(lyrics, 99)).toBe(-1);
  });
  it.each([[100, 0], [199, 0], [200, 1], [250, 1], [399, 2], [400, 3], [999, 3]])('播放%sms返回索引%s', (time, expected) => {
    expect(findCurrentIndex(lyrics, time)).toBe(expected);
  });
  it('同时间戳取最后一行，单行保持0', () => {
    expect(findCurrentIndex([{ time_ms: 100, text: 'a' }, { time_ms: 100, text: 'b' }], 100)).toBe(1);
    expect(findCurrentIndex([lyrics[0]], 100)).toBe(0);
  });
});
