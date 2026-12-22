



import { describe, expect, it } from 'vitest';
import { missingTranslationLyrics, parseTranslationLyrics, unresolvedTranslationLyrics, unsupportedTranslationLyrics } from '../translation';

describe('translation lyrics status contracts', () => {
  it.each([null, undefined, '', '   '])('classifies missing text %s', (raw) => {
    expect(parseTranslationLyrics(raw)).toEqual({ status: 'not-provided', lines: null });
  });
  it('keeps unsupported and unresolved states distinct from missing content', () => {
    expect(unsupportedTranslationLyrics()).toEqual({ status: 'unsupported', lines: null });
    expect(unresolvedTranslationLyrics()).toEqual({ status: 'not-fetched', lines: null });
    expect(missingTranslationLyrics()).toEqual({ status: 'not-provided', lines: null });
    expect(parseTranslationLyrics('untimed text')).toEqual({ status: 'not-fetched', lines: null });
  });
  it('returns parsed real timestamps and translation text', () => {
    expect(parseTranslationLyrics('[00:01.50]译文')).toEqual({ status: 'available', lines: [{ time_ms: 1500, text: '译文' }] });
  });
});
