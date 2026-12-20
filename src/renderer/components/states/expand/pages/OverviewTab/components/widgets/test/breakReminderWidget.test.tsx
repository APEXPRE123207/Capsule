



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { byClass, elements, invoke, text } from '../../../../../../test/tree';

import { BreakReminderWidget } from '../BreakReminderWidget';
import type { TreeElement } from '../../../../../../test/tree';
const slots = vi.hoisted(() => ({ cursor: 0, values: [] as unknown[], effects: [] as Array<() => unknown> }));
vi.mock('react', async (importOriginal) => { const actual = await importOriginal<typeof import('react')>(); const { mockHooks } = await import('../../../../../../test/hooks'); return mockHooks(actual, slots); });
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }) }));
beforeEach(() => { slots.cursor = 0; slots.values = []; slots.effects = []; });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

function render(openBreakReminderPage = vi.fn()) { slots.cursor = 0; return ((BreakReminderWidget({ openBreakReminderPage }) as TreeElement)); }
describe('BreakReminderWidget', () => {
  it('renders empty reminders and forwards navigation', () => { const open = vi.fn(); const root = render(open); expect(text(root)).toContain('overview.breakReminder.empty'); invoke(byClass(root, 'ov-dash-widget-title'), 'onClick'); expect(open).toHaveBeenCalledOnce(); });
  it('filters disabled, unnamed and invalid intervals', () => { slots.values = [[{ id: 'a', name: 'Break', intervalMinutes: 5, enabled: true }, { id: 'b', name: 'Disabled', intervalMinutes: 5, enabled: false }, { id: 'c', name: '', intervalMinutes: 5, enabled: true }, { id: 'd', name: 'Invalid', intervalMinutes: 0, enabled: true }], {}, 1000000]; expect(elements(render()).filter((node) => node.props.className === 'ov-dash-break-reminder-item')).toHaveLength(1); });
  it('renders elapsed progress and due state at boundary', () => { slots.values = [[{ id: 'a', name: 'Break', intervalMinutes: 5, enabled: true }], { a: 700000 }, 1000000]; const root = render(); expect(text(root)).toContain('overview.breakReminder.due'); expect(byClass(root, 'ov-dash-break-reminder-bar-fill').props.style).toEqual({ width: '100%' }); slots.values[2] = 850000; expect(byClass(render(), 'ov-dash-break-reminder-bar-fill').props.style).toEqual({ width: '50%' }); });
});
