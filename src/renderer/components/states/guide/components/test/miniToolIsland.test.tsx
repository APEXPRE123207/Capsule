



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { byClass, elements, text } from '../../../test/tree';
import { MiniToolIsland } from '../MiniToolIsland';
import type { TreeElement } from '../../../test/tree';
const slots = vi.hoisted(() => ({ cursor: 0, values: [] as unknown[], effects: [] as Array<() => unknown> }));
vi.mock('react', async (importOriginal) => { const actual = await importOriginal<typeof import('react')>(); const { mockHooks } = await import('../../../test/hooks'); return mockHooks(actual, slots); });
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }), initReactI18next: { type: '3rdParty', init: vi.fn() } }));
vi.mock('../../../../../i18n', () => ({ default: { t: (key: string) => key } }));
beforeEach(() => { slots.cursor = 0; slots.values = []; slots.effects = []; });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('MiniToolIsland', () => {
  it.each([['todo', 'mt-todo'], ['ai', 'mt-chat'], ['timer', 'mt-countdown'], ['pomodoro', 'mt-pomo']] as const)('renders %s demonstration', (demo, expected) => { const root = ((MiniToolIsland({ demo }) as TreeElement)); expect(byClass(root, expected)).toBeDefined(); });
  it('marks completed todo items using the demo tick', () => { slots.values = [2]; const root = ((MiniToolIsland({ demo: 'todo' }) as TreeElement)); expect(elements(root).filter((node) => String(node.props.className).startsWith('mt-todo-item') && String(node.props.className).includes('done'))).toHaveLength(2); });
  it('renders the initial and subsequent pomodoro clock', () => { expect(text(((MiniToolIsland({ demo: 'pomodoro' }) as TreeElement)))).toContain('25:00'); slots.cursor = 0; slots.values = [61]; expect(text(((MiniToolIsland({ demo: 'pomodoro' }) as TreeElement)))).toContain('23:59'); });
});
