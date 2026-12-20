



import { describe, expect, it } from 'vitest';
import { GifIcon } from '../gif-icon';

describe('GifIcon', () => {
  it('should contain expected keys', () => {
    expect(GifIcon).toHaveProperty('CLAWD_IDLE');
    expect(GifIcon).toHaveProperty('CLAWD_REVIEW');
    expect(GifIcon).toHaveProperty('CLAWD_WAITING');
    expect(GifIcon).toHaveProperty('CLAWD_WAVING');
  });

  it('all values should be strings starting with ../gif/ and ending with .gif', () => {
    Object.entries(GifIcon).forEach(([, value]) => {
      expect(typeof value).toBe('string');
      expect(value).toMatch(/^\.\.\/gif\/.+\.gif$/);
    });
  });

  it('should contain exactly 4 keys', () => {
    expect(Object.keys(GifIcon)).toHaveLength(4);
  });
});
