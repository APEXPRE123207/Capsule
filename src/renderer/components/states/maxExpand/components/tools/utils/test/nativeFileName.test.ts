



import { describe, expect, it } from 'vitest';
import normalizeNativeFileName from '../nativeFileName';

describe('native file name compatibility', () => {
  it('keeps native strings and decodes Windows UTF-16 including surrogate pairs', () => {
    expect(normalizeNativeFileName('archive.zip', 'fallback')).toBe('archive.zip');
    expect(normalizeNativeFileName({ Windows: [0x4e2d, 0x6587, 0xd83d, 0xde80, 46, 122, 105, 112] }, 'fallback')).toBe('中文🚀.zip');
  });
  it.each(['', null, undefined, 1, {}, { Windows: null }, { Windows: 'a.zip' }, { Windows: [] },
    { Windows: ['a'] }, { Windows: [1.5] }, { Windows: [-1] }, { Windows: [0x10000] }])('invalid or empty persisted file name %j falls back to readable text', (value) => {
      expect(normalizeNativeFileName(value, 'https://downloads.test/archive.zip')).toBe('https://downloads.test/archive.zip');
    });
});
