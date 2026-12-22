



import { describe, expect, it } from 'vitest';
import { EMAIL_PATTERN } from '../dynamicIslandPatterns';

describe('EMAIL_PATTERN', () => {
  it('accepts common email addresses', () => {
    expect(EMAIL_PATTERN.test('user@example.com')).toBe(true);
    expect(EMAIL_PATTERN.test('user.name+tag@example.co.uk')).toBe(true);
    expect(EMAIL_PATTERN.test('u@example.io')).toBe(true);
  });

  it('rejects malformed dot placement', () => {
    expect(EMAIL_PATTERN.test('user..name@example.com')).toBe(false);
    expect(EMAIL_PATTERN.test('.user@example.com')).toBe(false);
    expect(EMAIL_PATTERN.test('user.@example.com')).toBe(false);
    expect(EMAIL_PATTERN.test('user@example..com')).toBe(false);
  });

  it('rejects malformed domains', () => {
    expect(EMAIL_PATTERN.test('user@example')).toBe(false);
    expect(EMAIL_PATTERN.test('user@example.c')).toBe(false);
    expect(EMAIL_PATTERN.test('user@-example.com')).toBe(false);
    expect(EMAIL_PATTERN.test('user@example-.com')).toBe(false);
    expect(EMAIL_PATTERN.test('user@example.c0m')).toBe(false);
  });
});
