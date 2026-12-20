



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PerformanceMonitorSettingsPage } from '../PerformanceMonitorSettingsPage';
import { elementProps, elements, findElement, invoke, resetState } from '../../../../../../../../test/elementHarness';
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
const api = {
  getPerformanceSnapshot: vi.fn(() => Promise.resolve(true)),
  storeRead: vi.fn(() => Promise.resolve(true)),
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
describe('PerformanceMonitorSettingsPage', () => {
  it('provides four bounded color controls and rejects invalid colors', () => {
    const tree = PerformanceMonitorSettingsPage();
    const colors = elements(tree).filter((node) => elementProps(node).type === 'color');
    expect(colors).toHaveLength(4);
    invoke(colors[0], 'onChange', { target: { value: 'invalid' } });
    expect(api.storeWrite).not.toHaveBeenCalled();
    invoke(colors[0], 'onChange', { target: { value: '#123456' } });
    expect(api.storeWrite).toHaveBeenCalledWith('performance-monitor-chart-colors', expect.objectContaining({ cpu: '#123456' }));
    expect(api.settingsPreview).toHaveBeenCalled();
  });
  it('routes hardware choices and restores all default chart colors', () => {
    const tree = PerformanceMonitorSettingsPage();
    const hardware = elements(tree).filter((node) => typeof elementProps(node).resolveLabel === 'function');
    expect(hardware).toHaveLength(3);
    invoke(hardware[0], 'onChange', 'cpu-0');
    expect(api.storeWrite).toHaveBeenCalledWith('performance-monitor-hardware-selection', expect.objectContaining({ cpu: 'cpu-0' }));
    invoke(findElement(tree, (node) => elementProps(node)['aria-label'] === 'settings.app.performanceMonitor.resetColors'), 'onClick');
    expect(api.storeWrite).toHaveBeenCalledTimes(2);
  });
});
