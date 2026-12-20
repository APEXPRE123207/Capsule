



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import IslandPageLoading from '../islandPageLoading';
import { elementProps, findElement, resetState, textContent } from '../../test/elementHarness';
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en-US', language: 'en-US', changeLanguage: vi.fn(() => Promise.resolve()) } }) }));
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('islandPageLoading', () => {
  it('omits disabled loading and exposes polite status with both messages when enabled', () => {
    expect(IslandPageLoading({ title: 'Calendar', description: 'Loading', performanceModeEnabled: false })).toBeNull();
    const tree = IslandPageLoading({ title: 'Calendar', description: 'Loading', performanceModeEnabled: true });
    expect(elementProps(tree)).toMatchObject({ role: 'status', 'aria-live': 'polite' });
    expect(textContent(tree)).toBe('CalendarLoading');
    expect(elementProps(findElement(tree, (node) => node.props['aria-hidden'] === 'true')).className).toContain('spinner');
  });
});
