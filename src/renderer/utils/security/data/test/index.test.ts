



import { describe, expect, it } from 'vitest';
import {
  BASE32_ALPHABET,
  DEFAULT_TOTP_DIGITS,
  DEFAULT_TOTP_PERIOD_SECONDS,
  DEFAULT_TOTP_HMAC_HASH,
} from '../index';

describe('security data constants', () => {
  it('BASE32_ALPHABET is exactly 32 chars, only A-Z and 2-7', () => {
    expect(BASE32_ALPHABET).toHaveLength(32);
    expect(BASE32_ALPHABET).toMatch(/^[A-Z2-7]+$/);
  });

  it('DEFAULT_TOTP_DIGITS === 6', () => {
    expect(DEFAULT_TOTP_DIGITS).toBe(6);
  });

  it('DEFAULT_TOTP_PERIOD_SECONDS === 30', () => {
    expect(DEFAULT_TOTP_PERIOD_SECONDS).toBe(30);
  });

  it("DEFAULT_TOTP_HMAC_HASH === 'SHA-1'", () => {
    expect(DEFAULT_TOTP_HMAC_HASH).toBe('SHA-1');
  });
});
