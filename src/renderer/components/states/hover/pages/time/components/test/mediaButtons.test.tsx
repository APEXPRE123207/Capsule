



import { describe, expect, it, vi } from 'vitest';

import { elements, invoke } from '../../../../../test/tree';

import { MediaButtons } from '../MediaButtons';
import type { TreeElement } from '../../../../../test/tree';
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }), initReactI18next: { type: '3rdParty', init: vi.fn() } }));

describe('MediaButtons', () => {
  it.each(['countdown', 'brightness', 'volume'] as const)('reflects %s panel and delegates both toggles', (activePanel) => { const onPanelToggle = vi.fn(); const root = ((MediaButtons({ activePanel, onPanelToggle }) as TreeElement)); const buttons = elements(root).filter((node) => node.type === 'button'); expect(buttons.map((node) => node.props['aria-pressed'])).toEqual([activePanel === 'brightness', activePanel === 'volume']); buttons.forEach((button) => invoke(button, 'onClick')); expect(onPanelToggle.mock.calls).toEqual([['brightness'], ['volume']]); });
});
