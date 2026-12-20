



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MaxExpandLayoutSettingsPage } from '../MaxExpandLayoutSettingsPage';
import { elementProps, elements, findElement, invoke, resetState } from '../../../../../../../../test/elementHarness';
import makeAppSettingsProps from './appSettingsFixture';
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
const api = {
  storeRead: vi.fn(() => Promise.resolve(true)),
  onSettingsChanged: vi.fn(() => Promise.resolve(true)),
  storeWrite: vi.fn(() => Promise.resolve(true)),
  settingsPreview: vi.fn(() => Promise.resolve(true)),
};
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
  api.storeWrite.mockResolvedValue(true);
  vi.stubGlobal('window', { api, dispatchEvent: vi.fn() });
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('MaxExpandLayoutSettingsPage', () => {
  it('renders visible and hidden pages and forwards application mode settings', () => {
    const props = makeAppSettingsProps();
    const tree = MaxExpandLayoutSettingsPage(props);
    expect(elements(tree).filter((node) => String(elementProps(node).className).includes('preview-dot--hidden'))).toHaveLength(1);
    invoke(findElement(tree, (node) => elementProps(node).type === 'checkbox'), 'onChange', { target: { checked: true } });
    expect(api.storeWrite).toHaveBeenCalledWith('maxexpand-app-mode-enabled', true);
  });
  it('moves pages by drag without mutating the input layout', () => {
    const props = makeAppSettingsProps();
    const tree = MaxExpandLayoutSettingsPage(props);
    const rows = elements(tree).filter((node) => elementProps(node).draggable === true);
    invoke(rows[0], 'onDragStart');
    invoke(rows[1], 'onDrop');
    expect(props.updateMaxExpandNavLayout).toHaveBeenCalledWith([{ id: 'calendar', visible: false }, { id: 'todo', visible: true }]);
    expect(props.maxExpandNavLayout[0].id).toBe('todo');
  });
});
