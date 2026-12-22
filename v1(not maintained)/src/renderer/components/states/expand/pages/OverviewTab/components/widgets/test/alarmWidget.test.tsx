



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { byClass, invoke, text } from '../../../../../../test/tree';

import { AlarmWidget } from '../AlarmWidget';
import type { TreeElement } from '../../../../../../test/tree';
const slots = vi.hoisted(() => ({ cursor: 0, values: [] as unknown[], effects: [] as Array<() => unknown> }));
vi.mock('react', async (importOriginal) => { const actual = await importOriginal<typeof import('react')>(); const { mockHooks } = await import('../../../../../../test/hooks'); return mockHooks(actual, slots); });
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }) }));
beforeEach(() => { slots.cursor = 0; slots.values = []; slots.effects = []; });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

const model = vi.hoisted(() => ({ alarmIds: [1], setAlarmEnabled: vi.fn().mockResolvedValue(true) }));
vi.mock('../../../../../../maxExpand/components/alarm/hooks/useOverviewAlarmConfig', () => ({ useOverviewAlarmConfig: () => ({ alarmIds: model.alarmIds }) }));
beforeEach(() => { vi.stubGlobal('window', { api: { setAlarmEnabled: model.setAlarmEnabled } }); });
function alarm(enabled = true) { return { enabled, id: 1, label: 'Wake up', hour: 7, minute: 5, second: 0, repeat: 'once' }; }
function render(onOpenAlarmPage = vi.fn()) { slots.cursor = 0; return ((AlarmWidget({ onOpenAlarmPage }) as TreeElement)); }
describe('AlarmWidget', () => {
  it('renders empty selected alarms and forwards page navigation', () => { const open = vi.fn(); const root = render(open); expect(text(root)).toContain('overview.alarm.empty'); invoke(byClass(root, 'ov-dash-alarm-title'), 'onClick'); expect(open).toHaveBeenCalledOnce(); });
  it('renders selected alarm switch and toggles its enabled value', async () => { slots.values = [[alarm()], null, false]; const root = render(); expect(text(root)).toContain('Wake up07:05:00'); const button = byClass(root, 'ov-dash-alarm-toggle'); expect(button.props['aria-checked']).toBe(true); invoke(button, 'onClick'); await Promise.resolve(); expect(model.setAlarmEnabled).toHaveBeenCalledWith(1, false); expect(slots.values[1]).toBeNull(); });
  it('guards concurrent toggles and exposes save failure', async () => { let resolve!: (value: boolean) => void; model.setAlarmEnabled.mockReturnValue(new Promise<boolean>((done) => { resolve = done; })); slots.values = [[alarm(false)], null, false]; const root = render(); const button = byClass(root, 'ov-dash-alarm-toggle'); invoke(button, 'onClick'); invoke(button, 'onClick'); expect(model.setAlarmEnabled).toHaveBeenCalledOnce(); expect(byClass(render(), 'ov-dash-alarm-toggle').props.disabled).toBe(true); resolve(false); await Promise.resolve(); expect(byClass(render(), 'ov-dash-alarm-error').props.role).toBe('alert'); });
});
