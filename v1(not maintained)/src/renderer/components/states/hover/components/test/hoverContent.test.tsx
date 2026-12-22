



import { describe, expect, it, vi } from 'vitest';

import { translate } from '../../../test/tree';

import { HoverContent } from '../HoverContent';

import { HoverForm } from '../HoverForm';
import type { TreeElement } from '../../../test/tree';
vi.mock('../../../../../store/slices', () => ({ default: vi.fn() }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }), initReactI18next: { type: '3rdParty', init: vi.fn() } }));
const model = vi.hoisted(() => ({ useHover: vi.fn() }));
vi.mock('../../hooks/useHover', () => ({ useHover: model.useHover }));
describe('HoverContent', () => {
  it('forwards source props and all derived hover actions', () => { const props = { fullTimeStr: '12:34:56', lunarStr: 'lunar' }; const derived = { ...props, t: translate, hoverTab: 'weather', setHoverTab: vi.fn(), setExpanded: vi.fn(), contentRef: { current: null }, getDotLabel: vi.fn() }; model.useHover.mockReturnValue(derived); const root = ((HoverContent(props) as TreeElement)); expect(model.useHover).toHaveBeenCalledWith(props); expect(root.type).toBe(HoverForm); expect(root.props).toEqual(derived); });
});
