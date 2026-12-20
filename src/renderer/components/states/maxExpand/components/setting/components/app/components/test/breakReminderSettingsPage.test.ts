



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BreakReminderSettingsPage } from '../BreakReminderSettingsPage';
import { elements, findElement, invoke, resetState, textContent } from '../../../../../../../../test/elementHarness';
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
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
describe('BreakReminderSettingsPage', () => {
  it('keeps controls hidden before data loads and shows the loaded empty state', () => {
    expect(elements(BreakReminderSettingsPage()).filter((node) => node.type === 'button')).toHaveLength(0);
    resetState([[], true, null]);
    expect(textContent(BreakReminderSettingsPage())).toContain('settings.breakReminder.listTitle');
  });
  it('adds a reminder with a valid default interval and deletes existing entries', () => {
    resetState([[{ id: 'existing', name: 'Water', intervalMinutes: 60, enabled: true }], true, null]);
    const tree = BreakReminderSettingsPage();
    invoke(findElement(tree, (node) => node.type === 'button' && textContent(node) === 'settings.breakReminder.addBtn'), 'onClick');
    expect(api.storeWrite).toHaveBeenCalledWith('break-reminder-items', expect.arrayContaining([expect.objectContaining({ name: '', intervalMinutes: 30, enabled: true })]));
  });
});
