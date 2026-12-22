



import { describe, expect, it, vi } from 'vitest';

import { elements, invoke } from '../../../../../test/tree';

import { ToolButtons } from '../ToolButtons';
import type { TreeElement } from '../../../../../test/tree';
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }), initReactI18next: { type: '3rdParty', init: vi.fn() } }));

const model = vi.hoisted(() => ({ handleScreenshot: vi.fn(), handleTaskManager: vi.fn() }));
vi.mock('../../hooks/useToolButtons', () => ({ useToolButtons: () => model }));
describe('ToolButtons', () => {
  it('forwards both tool actions and renders accessible icons', () => { const root = ((ToolButtons() as TreeElement)); const buttons = elements(root).filter((node) => node.type === 'button'); expect(buttons).toHaveLength(2); buttons.forEach((button) => invoke(button, 'onClick')); expect(model.handleScreenshot).toHaveBeenCalledOnce(); expect(model.handleTaskManager).toHaveBeenCalledOnce(); expect(elements(root).filter((node) => node.type === 'img').every((node) => typeof node.props.alt === 'string')).toBe(true); });
});
