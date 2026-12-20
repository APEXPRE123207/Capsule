



import { describe, expect, expectTypeOf, it } from 'vitest';
import type { MusicProviderId, MusicProviderAuthState, MusicProviderAuthStatus, MusicProviderQrCodeResult } from '../musicProviderAuth';
describe('musicProviderAuth contracts', () => {
  it('fixes MusicProviderId fields and accepts its explicit legal fixture', () => {
    expectTypeOf<MusicProviderId>().toEqualTypeOf<'qishui'>();
    const fixture: MusicProviderId = 'qishui';
    expect(fixture).toBeDefined();
    // @ts-expect-error MusicProviderId 不接受协议集合外的值。
    const invalid: MusicProviderId = 'invalid';
    expect(invalid).toBe('invalid');
  });
  it('fixes MusicProviderAuthState fields and accepts its explicit legal fixture', () => {
    expectTypeOf<MusicProviderAuthState>().toEqualTypeOf<'idle' | 'waiting' | 'scanned' | 'confirmed' | 'expired' | 'rate_limited' | 'mfa_cancelled' | 'error'>();
    const fixture: MusicProviderAuthState = 'idle';
    expect(fixture).toBeDefined();
    // @ts-expect-error MusicProviderAuthState 不接受协议集合外的值。
    const invalid: MusicProviderAuthState = 'invalid';
    expect(invalid).toBe('invalid');
  });
  it('fixes MusicProviderAuthStatus fields and accepts its explicit legal fixture', () => {
    expectTypeOf<MusicProviderAuthStatus>().toEqualTypeOf<{
      provider: MusicProviderId;
      loggedIn: boolean;
      state: MusicProviderAuthState;
      retryAfterMs: number;
      errorCode?: string;
      message?: string;
    }>();
    const fixture: MusicProviderAuthStatus = { provider: 'qishui', loggedIn: false, state: 'idle', retryAfterMs: 0, errorCode: 'sample', message: 'sample' };
    expect(fixture).toBeDefined();
    // @ts-expect-error MusicProviderAuthStatus.loggedIn 禁止使用契约外字段值。
    const invalid: MusicProviderAuthStatus['loggedIn'] = 'invalid';
    expect(invalid).toBeDefined();
  });
  it('fixes MusicProviderQrCodeResult fields and accepts its explicit legal fixture', () => {
    expectTypeOf<MusicProviderQrCodeResult>().toEqualTypeOf<{
      provider: MusicProviderId;
      loggedIn: boolean;
      state: MusicProviderAuthState;
      retryAfterMs: number;
      errorCode?: string;
      message?: string;
      token: string;
      qrContent: string;
      expiresAt: number | null;
    }>();
    const fixture: MusicProviderQrCodeResult = { provider: 'qishui', loggedIn: false, state: 'idle', retryAfterMs: 0, errorCode: 'sample', message: 'sample', token: 'sample', qrContent: 'sample', expiresAt: null };
    expect(fixture).toBeDefined();
    // @ts-expect-error MusicProviderQrCodeResult.loggedIn 禁止使用契约外字段值。
    const invalid: MusicProviderQrCodeResult['loggedIn'] = 'invalid';
    expect(invalid).toBeDefined();
  });
});
