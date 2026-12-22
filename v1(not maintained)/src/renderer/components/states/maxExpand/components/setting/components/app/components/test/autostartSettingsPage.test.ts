



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AutostartSettingsPage } from '../AutostartSettingsPage';
import { elementProps, elements, findElement, invoke, resetState, textContent } from '../../../../../../../../test/elementHarness';
import makeAppSettingsProps from './appSettingsFixture';
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
const api = {
  quitApp: vi.fn(() => Promise.resolve(true)),
  restartApp: vi.fn(() => Promise.resolve(true)),
  openLogsFolder: vi.fn(() => Promise.resolve(true)),
  clearLogsCache: vi.fn(() => Promise.resolve(true)),
  autostartSet: vi.fn(() => Promise.resolve(true)),
};
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
  vi.stubGlobal('window', { api, dispatchEvent: vi.fn() });
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('AutostartSettingsPage', () => {
  it.each(['disabled', 'enabled', 'high-priority'] as const)('shows %s as active and persists selected mode', (mode) => {
    const props = makeAppSettingsProps();
    props.autostartMode = mode;
    const tree = AutostartSettingsPage(props);
    const options = elements(tree).filter((node) => node.type === 'button' && String(elementProps(node).className).includes('settings-lyrics-source-btn'));
    expect(options).toHaveLength(3);
    expect(options.filter((node) => String(elementProps(node).className).includes('active'))).toHaveLength(1);
    invoke(options[2], 'onClick');
    expect(props.setAutostartMode).toHaveBeenCalledWith('high-priority');
    expect(api.autostartSet).toHaveBeenCalledWith('high-priority');
  });
  it('disables clearing action while a previous clear is pending', () => {
    resetState(['clearing']);
    const tree = AutostartSettingsPage(makeAppSettingsProps());
    expect(elementProps(findElement(tree, (node) => textContent(node) === 'settings.app.autostart.logsClearing')).disabled).toBe(true);
  });
});
