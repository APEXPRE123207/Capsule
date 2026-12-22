



import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildReplayHeaders, createReplayNonce } from '../index';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('replay nonce capability fallback', () => {
  it.each([{ provider: undefined }, { provider: {} }])('uses the legacy random source for crypto=$provider', ({ provider }) => {
    vi.stubGlobal('crypto', provider);
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    expect(createReplayNonce()).toBe('80808080808080808080808080808080');
    expect(random).toHaveBeenCalledTimes(16);
    expect(buildReplayHeaders('timestamp', 'nonce', 1234)).toEqual({ timestamp: '1234', nonce: '80808080808080808080808080808080' });
  });
});
