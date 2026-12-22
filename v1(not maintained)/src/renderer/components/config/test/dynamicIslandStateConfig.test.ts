



import { describe, expect, it } from 'vitest';
import { getStateClassName, STATE_CONFIGS } from '../dynamicIslandStateConfig';

describe('island state presentation', () => {
  it('omits the idle class and preserves each active state class', () => {
    expect(getStateClassName('idle')).toBe('');
    expect(getStateClassName('hover')).toBe('hover');
    expect(getStateClassName('maxExpand')).toBe('maxExpand');
    expect(getStateClassName('lyricsTranslation')).toBe('lyricsTranslation');
  });
  it('uses passthrough for idle/minimal and the configured delayed lyric and hover transitions', () => {
    expect(STATE_CONFIGS.idle).toEqual({ name: 'idle', mousePassthrough: true, expanded: false, enterDelay: 0, leaveDelay: 0 });
    expect(STATE_CONFIGS.hover).toEqual({ name: 'hover', mousePassthrough: false, expanded: true, enterDelay: 60, leaveDelay: 80 });
    expect(STATE_CONFIGS.lyrics.enterDelay).toBe(50);
    expect(STATE_CONFIGS.lyricsTranslation.enterDelay).toBe(50);
    expect(STATE_CONFIGS.maxExpand.expanded).toBe(true);
    expect(STATE_CONFIGS.maxExpand.mousePassthrough).toBe(false);
  });
});
