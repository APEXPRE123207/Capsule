



import { beforeEach, describe, expect, it, vi } from 'vitest';

import { byClass, elements, invoke, text } from '../../../../../../test/tree';

import { CountdownWidget } from '../CountdownWidget';

import { CountdownCard } from '../../../../../../maxExpand/components/countdown/components/CountdownCard';
import type { TreeElement } from '../../../../../../test/tree';
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }) }));
const model = vi.hoisted(() => ({ items: [] as Array<{ id: number; name: string; date: string; color: string; type: string; pinned?: boolean; archived?: boolean }>, loaded: true, error: null as string | null }));
vi.mock('../../../../../../maxExpand/components/countdown/hooks/useCountdownItems', () => ({ useCountdownItems: () => model }));
vi.mock('../../../../../../maxExpand/components/countdown/hooks/useCountdownToday', () => ({ useCountdownToday: () => new Date('2026-10-06T00:00:00') }));
beforeEach(() => { model.items = []; model.loaded = true; model.error = null; });
describe('CountdownWidget', () => {
  it.each([['new', true, null], ['loading', false, null], ['saveError', true, 'error']] as const)('renders empty %s state', (key, loaded, error) => { model.loaded = loaded; model.error = error; const openTargetPage = vi.fn(); const root = ((CountdownWidget({ openTargetPage }) as TreeElement)); expect(text(root)).toContain(`countdown.manage.${key}`); invoke(byClass(root, 'ov-dash-countdown-empty'), 'onClick'); expect(openTargetPage).toHaveBeenCalledWith('countdown'); });
  it('filters archived events, caps visible cards and opens management', () => { model.items = [1, 2, 3, 4].map((id) => ({ id, name: `Event${id}`, date: '2026-12-01', color: '#fff', type: 'countdown', archived: id === 4 })); const openTargetPage = vi.fn(); const root = ((CountdownWidget({ openTargetPage }) as TreeElement)); const cards = elements(root).filter((node) => node.type === CountdownCard); expect(cards).toHaveLength(2); expect(cards.every((node) => node.props.compact === true)).toBe(true); invoke(cards[0], 'onClick'); expect(openTargetPage).toHaveBeenCalledWith('countdown'); });
});
