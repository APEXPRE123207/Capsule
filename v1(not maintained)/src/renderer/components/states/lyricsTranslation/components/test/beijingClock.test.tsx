



import { describe, expect, it, vi } from 'vitest';
import { BeijingClock } from '../BeijingClock';
import type { TreeElement } from '../../../test/tree';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }) }));

describe('BeijingClock', () => {
  it.each([[false, '12:34'], [true, null], [true, '']] as const)('omits disabled or empty clock', (clockEnabled, clockText) => { expect(((BeijingClock({ clockEnabled, clockText }) as TreeElement))).toBeNull(); });
  it('renders enabled clock text', () => { const root = ((BeijingClock({ clockEnabled: true, clockText: '12:34' }) as TreeElement)); expect(root?.props).toEqual({ className: 'lyrics-time', children: '12:34' }); });
});
