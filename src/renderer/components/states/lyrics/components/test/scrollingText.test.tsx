



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { byClass, text } from '../../../test/tree';

import { ScrollingText } from '../ScrollingText';
import type { TreeElement } from '../../../test/tree';
const slots = vi.hoisted(() => ({ cursor: 0, values: [] as unknown[], effects: [] as Array<() => unknown> }));
vi.mock('react', async (importOriginal) => { const actual = await importOriginal<typeof import('react')>(); const { mockHooks } = await import('../../../test/hooks'); return mockHooks(actual, slots); });
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }) }));
beforeEach(() => { slots.cursor = 0; slots.values = []; slots.effects = []; });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('ScrollingText', () => {
  it('keeps fitting content static without scroll styles', () => { const root = ((ScrollingText({ children: 'Fits', className: 'custom' }) as TreeElement)); expect(root.props.className).toBe('custom scroll-text'); expect(byClass(root, 'scroll-text-content').props.style).toBeUndefined(); expect(text(root)).toBe('Fits'); });
  it.each([[-1, '0px'], [0.5, '90px'], [2, '180px']] as const)('clamps progress %s and maps overflow offset', (scrollProgress, offset) => { slots.values = [180]; const root = ((ScrollingText({ scrollProgress, children: 'Overflow', className: 'custom' }) as TreeElement)); expect(root.props.className).toContain('is-progress-driven'); expect(byClass(root, 'scroll-text-content').props.style).toEqual({ '--scroll-text-distance': '180px', '--scroll-text-duration': '14s', '--scroll-text-offset': offset }); });
  it('uses timed scrolling when no explicit progress is supplied', () => { slots.values = [18]; const root = ((ScrollingText({ children: 'Overflow', className: 'custom' }) as TreeElement)); expect(root.props.className).toContain('is-overflowing'); expect(root.props.className).not.toContain('is-progress-driven'); expect(byClass(root, 'scroll-text-content').props.style).toMatchObject({ '--scroll-text-duration': '6s' }); });
});
