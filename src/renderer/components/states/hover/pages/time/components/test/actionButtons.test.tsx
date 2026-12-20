



import { describe, expect, it, vi } from 'vitest';

import { elements, invoke } from '../../../../../test/tree';

import { ActionButtons } from '../ActionButtons';
import type { TreeElement } from '../../../../../test/tree';
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }), initReactI18next: { type: '3rdParty', init: vi.fn() } }));

const model = vi.hoisted(() => ({ handleHide: vi.fn(), handleQuit: vi.fn() }));
vi.mock('../../hooks/useActionButtons', () => ({ useActionButtons: () => model }));
describe('ActionButtons', () => {
  it('forwards both tool actions and renders accessible icons', () => { const root = ((ActionButtons({}) as TreeElement)); const buttons = elements(root).filter((node) => node.type === 'button'); expect(buttons).toHaveLength(2); buttons.forEach((button) => invoke(button, 'onClick')); expect(model.handleHide).toHaveBeenCalledOnce(); expect(model.handleQuit).toHaveBeenCalledOnce(); expect(elements(root).filter((node) => node.type === 'img').every((node) => typeof node.props.alt === 'string')).toBe(true); });
  it('respects supplied icon overrides', () => { const root = ((ActionButtons({ hideIcon: 'hide.svg', powerOffIcon: 'quit.svg' }) as TreeElement)); expect(elements(root).filter((node) => node.type === 'img').map((node) => node.props.src)).toEqual(['hide.svg', 'quit.svg']); });
});
