



import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readEffectiveAudioVolume, clampVolume } from '../volume';

describe('audio volume utils', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'window', {
      value: {
        api: {
          storeRead: vi.fn((key: string) => {
            const volumes: Record<string, number> = {
              'sound-volume-global': 0.8,
              'sound-volume-alarm': 0.5,
              'sound-volume-effect': 2,
            };
            return Promise.resolve(volumes[key] ?? null);
          }),
        },
      },
      configurable: true,
      writable: true,
    });
  });

  it('clamps invalid and out-of-range values', () => {
    expect(clampVolume(Number.NaN)).toBe(1);
    expect(clampVolume(-1)).toBe(0);
    expect(clampVolume(2)).toBe(1);
    expect(clampVolume(0.6)).toBe(0.6);
  });

  it('combines global and category volume', async () => {
    await expect(readEffectiveAudioVolume('alarm')).resolves.toBe(0.4);
    await expect(readEffectiveAudioVolume('effect')).resolves.toBe(0.8);
  });
});
