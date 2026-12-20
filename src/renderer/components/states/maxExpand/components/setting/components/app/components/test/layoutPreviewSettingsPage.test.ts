



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LayoutPreviewSettingsPage } from '../LayoutPreviewSettingsPage';
import { elementProps, elements, findElement, invoke, resetState, rewindState, textContent } from '../../../../../../../../test/elementHarness';
import makeAppSettingsProps from './appSettingsFixture';
const { store } = vi.hoisted(() => ({
  store: { setNotification: vi.fn(), springAnimation: true, animationSpeed: 'normal', dominantColor: [20, 40, 60] },
}));
// 直接调用组件的测试保留选择器，避免使用外部 React dispatcher。
vi.mock('zustand/react/shallow', () => ({ useShallow: (selector: unknown) => selector }));
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('../../../../../../../../../store/slices', () => ({ default: Object.assign((selector?: (state: typeof store) => unknown) => selector ? selector(store) : store, { getState: () => store }) }));
vi.mock('../../../../../../../hover/pages/lyric/components/SilkyWave', () => ({ SilkyWave: vi.fn() }));
vi.mock('../../preview/MusicBgWavePreview', () => ({ MusicBgWavePreview: vi.fn() }));
const api = {
  storeRead: vi.fn(() => Promise.resolve(true)),
  storeWrite: vi.fn(() => Promise.resolve(true)),
};
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
  api.storeWrite?.mockResolvedValue(true);
  vi.stubGlobal('window', { api, dispatchEvent: vi.fn() });
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('LayoutPreviewSettingsPage', () => {
  it('forwards widget and clock selection with current preview configuration', () => {
    const props = makeAppSettingsProps();
    const tree = LayoutPreviewSettingsPage(props);
    const previews = elements(tree).filter((node) => node.type === props.OverviewPreviewComponent);
    expect(elementProps(previews[0]).layoutConfig).toBe(props.layoutConfig);
    invoke(findElement(tree, (node) => node.type === 'button' && textContent(node) === 'Todo'), 'onClick');
    expect(props.updateLayout).toHaveBeenCalledWith('left', 'todo');
    invoke(findElement(tree, (node) => node.type === 'button' && textContent(node) === 'Gradient'), 'onClick');
    expect(props.updateClockStyle).toHaveBeenCalledWith('gradient');
  });
  it('keeps gradient colors editable across clock styles', () => {
    const props = makeAppSettingsProps();
    expect(elements(LayoutPreviewSettingsPage(props)).filter((node) => elementProps(node).type === 'color')).toHaveLength(1);
    props.layoutConfig.clockStyle = 'gradient';
    rewindState();
    const tree = LayoutPreviewSettingsPage(props);
    const colors = elements(tree).filter((node) => elementProps(node).type === 'color');
    expect(colors.length).toBeGreaterThan(0);
    invoke(colors[0], 'onChange', { target: { value: '#123456' } });
    expect(props.updateGradientColor).toHaveBeenCalledWith('#123456');
  });
});
