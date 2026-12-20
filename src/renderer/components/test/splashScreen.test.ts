



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SplashScreen } from '../SplashScreen';
import { elementProps, findElement, invoke, resetState, rewindState, hookMocks } from './elementHarness';
const shell = vi.hoisted(() => ({ fadeOut: false, videoRef: { current: null }, handleVideoEnded: vi.fn() }));
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('./elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en-US', language: 'en-US', changeLanguage: vi.fn(() => Promise.resolve()) } }) }));
vi.mock('../hooks/useSplash', () => ({ useSplash: () => shell }));
vi.mock('../components/DynamicIslandSharedWaveEffect', () => ({ WaveEffect: vi.fn() }));
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('SplashScreen', () => {
  it.each([false, true])('renders fadeOut=%s and forwards media completion', (fadeOut) => {
    shell.fadeOut = fadeOut;
    const tree = SplashScreen();
    expect(String(elementProps(tree).className).includes('fade-out')).toBe(fadeOut);
    expect(elementProps(tree).style).toEqual({ background: '#000000' });
    const video = findElement(tree, (node) => node.type === 'video');
    expect(elementProps(video).muted).toBe(true);
    invoke(video, 'onEnded');
    expect(shell.handleVideoEnded).toHaveBeenCalledOnce();
  });
  it('renders a custom background color supplied by its local state', () => {
    resetState(['#123456']);
    expect(elementProps(SplashScreen()).style).toEqual({ background: '#123456' });
  });
});

it.each(['#123456', null, 42, false])('loads the saved background color only for string values %j', async (value) => {
  const storeRead = vi.fn<(key: string) => Promise<unknown>>().mockResolvedValue(value);
  vi.stubGlobal('window', { api: { storeRead } });
  SplashScreen();
  hookMocks.useEffect.mock.calls[0][0]();
  await Promise.resolve();
  rewindState();
  expect(elementProps(SplashScreen()).style).toEqual({ background: typeof value === 'string' ? value : '#000000' });
  expect(storeRead).toHaveBeenCalledWith('splash-bg-color');
});
it('preserves the default background after a rejected store read', async () => {
  const storeRead = vi.fn<(key: string) => Promise<unknown>>().mockRejectedValue(new Error('store'));
  vi.stubGlobal('window', { api: { storeRead } });
  SplashScreen();
  hookMocks.useEffect.mock.calls[0][0]();
  await Promise.resolve();
  await Promise.resolve();
  rewindState();
  expect(elementProps(SplashScreen()).style).toEqual({ background: '#000000' });
});
