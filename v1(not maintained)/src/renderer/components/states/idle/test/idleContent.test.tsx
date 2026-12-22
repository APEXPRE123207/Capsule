



import { describe, expect, it, vi } from 'vitest';

import { IdleContent } from '../IdleContent';

import { IdleForm } from '../components/IdleForm';
import type { TreeElement } from '../../test/tree';
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }), initReactI18next: { type: '3rdParty', init: vi.fn() } }));
const model = vi.hoisted(() => ({ useIdle: vi.fn() }));
vi.mock('../hooks/useIdle', () => ({ useIdle: model.useIdle }));
describe('IdleContent', () => {
  it('passes input to idle hook and forwards derived display state', () => { const props = { timeStr: 'time', dayStr: 'day', weather: { temperature: 20 }, timerState: 'idle' as const, remainingSeconds: 0, pomodoroRunning: false, pomodoroRemaining: 0 }; const derived = { ...props, p0Count: 3, isTimerActive: true, h: 1, m: 2, s: 3, padZero: vi.fn() }; model.useIdle.mockReturnValue(derived); const root = ((IdleContent(props) as TreeElement)); expect(model.useIdle).toHaveBeenCalledWith(props); expect(root.type).toBe(IdleForm); expect(root.props).toMatchObject(derived); });
});
