



import { describe, expect, it } from 'vitest';
import { parseSyncedLines } from '../parsers';

describe('auto layout single syllable regression', () => {
  it.each(['<0,500,0>Hello', '(0,500)Hello', 'Hello<0,500,0>', 'Hello(0,500)'])('retains actual syllables for %s', (segment) => {
    expect(parseSyncedLines(`[1000,500]${segment}`, 'auto', 'relative')).toEqual([
      { time_ms: 1000, duration_ms: 500, text: 'Hello', syllables: [{ start_offset_ms: 0, duration_ms: 500, text: 'Hello' }] },
    ]);
  });

  it.each(['<0,500,0>Hello', 'Hello<0,500,0>'])('does not score an untimed line against real syllable text in %s', (segment) => {
    const result = parseSyncedLines(`[0,500]A long untimed fallback line\n[1000,500]${segment}`, 'auto', 'relative');
    expect(result[0]).toMatchObject({ text: 'A long untimed fallback line', syllables: [] });
    expect(result[1]).toMatchObject({ text: 'Hello', syllables: [{ start_offset_ms: 0, duration_ms: 500, text: 'Hello' }] });
  });

  it('preserves untimed fallback text and the existing suffix selection on equal syllable scores', () => {
    expect(parseSyncedLines('[1000,500]untimed', 'auto', 'relative')).toEqual([
      { time_ms: 1000, duration_ms: 500, text: 'untimed', syllables: [] },
    ]);
  });
});
