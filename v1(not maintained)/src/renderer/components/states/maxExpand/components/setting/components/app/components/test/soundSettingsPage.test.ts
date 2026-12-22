



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SoundSettingsPage } from '../SoundSettingsPage';
import { elementProps, elements, findElement, invoke, resetState, } from '../../../../../../../../test/elementHarness';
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
describe('SoundSettingsPage', () => {
  it('renders three volume controls with explicit bounds', () => {
    const controls = elements(SoundSettingsPage()).filter((node) => elementProps(node).type === 'range');
    expect(controls).toHaveLength(3);
    controls.forEach((control) => expect(elementProps(control)).toMatchObject({ min: 0, max: 100, value: 100 }));
  });
  it.each([['200', 1], ['-20', 0], ['NaN', 0], ['25', 0.25]] as const)('normalizes %s before persisting', (input, expected) => {
    invoke(findElement(SoundSettingsPage(), (node) => elementProps(node).type === 'range'), 'onChange', { target: { value: input } });
    expect(api.storeWrite).toHaveBeenCalledWith('sound-volume-global', expected);
  });
});
