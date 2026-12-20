



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { byClass, elements, invoke, text } from '../../../../../../test/tree';

import { MokugyoWidget } from '../MokugyoWidget';
import type { TreeElement } from '../../../../../../test/tree';
const slots = vi.hoisted(() => ({ cursor: 0, values: [] as unknown[], effects: [] as Array<() => unknown> }));
vi.mock('react', async (importOriginal) => { const actual = await importOriginal<typeof import('react')>(); const { mockHooks } = await import('../../../../../../test/hooks'); return mockHooks(actual, slots); });
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }) }));
beforeEach(() => { slots.cursor = 0; slots.values = []; slots.effects = []; });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

function render() { slots.cursor = 0; return ((MokugyoWidget() as TreeElement)); }
beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('window', { setTimeout, clearTimeout, requestAnimationFrame: (callback: () => void) => { callback(); return 1; } }); });
describe('MokugyoWidget', () => {
  it('starts with zero merit and empty floating layer', () => { const root = render(); expect(text(byClass(root, 'ov-dash-mokugyo-count'))).toContain('0'); expect(elements(root).filter((node) => node.props.className === 'ov-dash-mokugyo-float')).toHaveLength(0); });
  it('increments merit, animates the strike and removes floating feedback', () => { invoke(byClass(render(), 'ov-dash-mokugyo-hit-btn'), 'onClick'); const root = render(); expect(text(byClass(root, 'ov-dash-mokugyo-count'))).toContain('1'); expect(byClass(root, 'ov-dash-mokugyo-icon').props.className).toContain('--hit'); expect(elements(root).filter((node) => node.props.className === 'ov-dash-mokugyo-float')).toHaveLength(1); vi.advanceTimersByTime(220); expect(slots.values[0]).toBe(false); vi.advanceTimersByTime(680); expect(slots.values[2]).toEqual([]); });
});
