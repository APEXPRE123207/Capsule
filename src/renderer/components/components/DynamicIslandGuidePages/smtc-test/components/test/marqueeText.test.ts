



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MarqueeText } from '../MarqueeText';
import { elementProps, findElement, resetState, textContent } from '../../../../../test/elementHarness';
const hooks = vi.hoisted(() => ({ containerRef: { current: null }, textRef: { current: null }, distance: 0 }));
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en-US', language: 'en-US', changeLanguage: vi.fn(() => Promise.resolve()) } }) }));
vi.mock('../../hooks/useMarqueeOverflow', () => ({ useMarqueeOverflow: () => hooks }));
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('MarqueeText', () => {
  it.each([0, 40])('scrolls only overflowing content at distance=%s', (distance) => {
    hooks.distance = distance;
    const tree = MarqueeText({ children: 'Long song title', className: 'title' });
    expect(elementProps(tree).className).toBe('title');
    const text = findElement(tree, (node) => node.type === 'span');
    expect(textContent(tree)).toBe('Long song title');
    expect(String(elementProps(text).className).includes('scrolling')).toBe(distance > 0);
    expect(elementProps(text).style).toEqual(distance > 0 ? { '--marquee-distance': '-40px' } : undefined);
  });
});
