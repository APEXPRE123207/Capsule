



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeSettingsPage } from '../ThemeSettingsPage';
import { elementProps, findElement, invoke, resetState, rewindState, textContent } from '../../../../../../../../test/elementHarness';
import makeAppSettingsProps from './appSettingsFixture';
const { store } = vi.hoisted(() => ({
  store: { setNotification: vi.fn(), springAnimation: true, animationSpeed: 'normal', dominantColor: [20, 40, 60] },
}));
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('../../../../../../../../../store/slices', () => ({ default: Object.assign((selector?: (state: typeof store) => unknown) => selector ? selector(store) : store, { getState: () => store }) }));
const api = {
  storeRead: vi.fn(() => Promise.resolve(true)),
  storeWrite: vi.fn(() => Promise.resolve(true)),
  settingsPreview: vi.fn(() => Promise.resolve(true)),
  readFontFile: vi.fn(() => Promise.resolve(true)),
  openFontDialog: vi.fn(() => Promise.resolve(true)),
};
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
  api.storeWrite.mockResolvedValue(true);
  vi.stubGlobal('window', { api, dispatchEvent: vi.fn() });
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('ThemeSettingsPage', () => {
  it('hides media-specific controls until a matching background is selected', () => {
    const props = makeAppSettingsProps();
    const empty = textContent(ThemeSettingsPage(props));
    props.bgMediaType = 'video';
    props.bgMediaPreviewUrl = 'blob:video';
    rewindState();
    const video = textContent(ThemeSettingsPage(props));
    expect(video).toContain('settings.app.theme.videoMutedToggle');
    expect(empty).not.toContain('settings.app.theme.videoMutedToggle');
  });
  it('clamps opacity at both boundaries and handles invalid input', () => {
    const props = makeAppSettingsProps();
    vi.useFakeTimers();
    const tree = ThemeSettingsPage(props);
    const opacity = findElement(tree, (node) => elementProps(node).type === 'range' && elementProps(node).min === 10);
    invoke(opacity, 'onChange', { target: { value: '-20' } });
    expect(props.applyIslandOpacity).toHaveBeenLastCalledWith(10);
    invoke(opacity, 'onChange', { target: { value: '999' } });
    expect(props.applyIslandOpacity).toHaveBeenLastCalledWith(100);
    invoke(opacity, 'onChange', { target: { value: 'NaN' } });
    expect(props.applyIslandOpacity).toHaveBeenLastCalledWith(100);
    vi.runAllTimers();
    expect(props.persistIslandOpacity).toHaveBeenCalledWith(100);
    vi.useRealTimers();
  });
});
