



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MusicBgWavePreview } from '../MusicBgWavePreview';
import { elementProps, resetState, hookMocks } from '../../../../../../../../test/elementHarness';
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en-US', language: 'en-US', changeLanguage: vi.fn(() => Promise.resolve()) } }) }));
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
  vi.stubGlobal('requestAnimationFrame', vi.fn(() => 7));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('MusicBgWavePreview', () => {
  it.each([false, true])('creates preview canvas playing=%s and schedules only active animation', (playing) => {
    const tree = MusicBgWavePreview({ playing, color: [10, 20, 30] });
    expect(tree.type).toBe('canvas');
    expect(elementProps(tree).className).toBe('settings-music-bg-wave-canvas');
    const effect = hookMocks.useEffect.mock.calls[0][0] as () => () => void;
    const cleanup = effect();
    expect(requestAnimationFrame).toHaveBeenCalledTimes(playing ? 1 : 0);
    cleanup();
    expect(cancelAnimationFrame).toHaveBeenCalledWith(playing ? 7 : 0);
  });
});
