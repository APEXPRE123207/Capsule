



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProcessIndicator } from '../ProcessIndicator';
import { elementProps, elements, resetState } from '../../../../test/elementHarness';
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en-US', language: 'en-US', changeLanguage: vi.fn(() => Promise.resolve()) } }) }));
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('ProcessIndicator', () => {
  it.each([[0, 0, []], [3, 1, ['completed', 'active', 'inactive']], [3, 4, ['completed', 'completed', 'completed']]] as const)('renders total=%s current=%s with expected segment classes', (total, current, expected) => {
    const tree = ProcessIndicator({ total, current });
    const segments = elements(tree).filter((node) => String(elementProps(node).className).startsWith('process-indicator-segment'));
    expect(segments.map((node) => String(elementProps(node).className).split(' ')[1])).toEqual(expected);
    expect(elementProps(tree).style).toHaveProperty('--process-indicator-duration');
  });
});
