



import { describe, expect, it } from 'vitest';
import { resolveCountryCode, resolveCountryIcon } from '../country-icon';
import { resolveDevIconByFileName, resolveDevIconByLanguage, resolveDevIconLanguage } from '../dev-icon';

describe('icon missing runtime inputs', () => {
  it.each([null, undefined])('keeps missing input %s in the existing empty fallback', (input) => {
    expect(Reflect.apply(resolveCountryCode, undefined, [input])).toBe('');
    expect(Reflect.apply(resolveCountryIcon, undefined, [input])).toBeUndefined();
    expect(Reflect.apply(resolveDevIconLanguage, undefined, [input])).toBe('plaintext');
    expect(Reflect.apply(resolveDevIconByLanguage, undefined, [input])).toBeUndefined();
    expect(Reflect.apply(resolveDevIconByFileName, undefined, [input])).toBeUndefined();
  });

  it.each([
    ['main.c++', '../svg/devicons/cplusplus-original.svg'],
    ['main.cs', '../svg/devicons/csharp-original.svg'],
    ['main.TSX', '../svg/devicons/react-original.svg'],
    ['main.unknown', undefined],
    ['main.', undefined],
    ['main.ts/path', undefined],
  ])('resolves only the final supported extension of %s', (fileName, expected) => {
    expect(resolveDevIconByFileName(fileName)).toBe(expected);
  });
});
