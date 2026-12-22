



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StandaloneWindow } from '../StandaloneWindow';
import { elementProps, findElement, invoke, resetState } from './elementHarness';
const shell = vi.hoisted(() => ({ activeTab: 'todo', switchTab: vi.fn(), bgMedia: null, bgVideoFit: 'cover', bgVideoMuted: true, bgVideoVolume: 0.6, bgVideoHwDecode: true, bgVideoElementRef: { current: null }, bgImageOpacity: 80, bgImageBlur: 5, standaloneMacControls: false, handleVideoLoadedMetadata: vi.fn(), handleVideoCanPlay: vi.fn() }));
const store = vi.hoisted(() => ({ state: 'idle' }));
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('./elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en-US', language: 'en-US', changeLanguage: vi.fn(() => Promise.resolve()) } }) }));
vi.mock('../hooks/useStandaloneWindowShell', () => ({ useStandaloneWindowShell: () => shell }));
vi.mock('../../store/slices', () => ({ default: (selector: (value: typeof store) => unknown) => selector(store) }));
vi.mock('../components/StandaloneWindowViewport', () => ({ StandaloneWindowViewport: vi.fn() }));
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('StandaloneWindow', () => {
  it.each(['todo', 'settings'])('forwards the %s tab and window media options to its actual child nodes', (activeTab) => {
    shell.activeTab = activeTab;
    const tree = StandaloneWindow();
    expect(elementProps(tree).className).toBe('cw-root');
    const viewport = findElement(tree, (node) => 'state' in elementProps(node));
    expect(elementProps(viewport)).toMatchObject({ activeTab, state: 'idle' });
    const background = findElement(tree, (node) => 'bgImageOpacity' in elementProps(node));
    expect(elementProps(background)).toMatchObject({ bgImageOpacity: 80, bgImageBlur: 5, bgVideoVolume: 0.6 });
    const chrome = findElement(tree, (node) => 'switchTab' in elementProps(node));
    invoke(chrome, 'switchTab', 'memo');
    expect(shell.switchTab).toHaveBeenCalledWith('memo');
  });
});
