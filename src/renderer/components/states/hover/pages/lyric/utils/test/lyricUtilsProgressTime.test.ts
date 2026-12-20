



import { describe, expect, it } from 'vitest';
import { formatProgressTime } from '../lyricUtils';

describe('formatProgressTime', () => {
  it.each([
    { ms: 0, expected: '00:00' },
    { ms: 999, expected: '00:00' },
    { ms: 62500, expected: '01:02' },
    { ms: 180000, expected: '03:00' },
    { ms: 599999, expected: '09:59' },
    { ms: 600000, expected: '10:00' },
    { ms: 4503000, expected: '75:03' },
    { ms: 6000000, expected: '100:00' },
    { ms: -5000, expected: '00:00' },
    { ms: Number.NaN, expected: '00:00' },
    { ms: Number.POSITIVE_INFINITY, expected: '00:00' },
  ])('$ms 毫秒格式化为 $expected', ({ ms, expected }) => {
    expect(formatProgressTime(ms)).toBe(expected);
  });
});
