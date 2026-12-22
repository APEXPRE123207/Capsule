



import { describe, expect, it, vi } from 'vitest';

import { byClass, elements, invoke, text, translate } from '../../../test/tree';

import { GuideFooter } from '../GuideFooter';
import type { TreeElement } from '../../../test/tree';
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }), initReactI18next: { type: '3rdParty', init: vi.fn() } }));

function fixture() { return { t: translate, page: 0, isLast: false, pageCount: 3, onSelectPage: vi.fn(), onFinish: vi.fn(), onPrev: vi.fn(), onNext: vi.fn() }; }
function render(props = fixture()) { return ((GuideFooter(props as unknown as Parameters<typeof GuideFooter>[0]) as TreeElement)); }
describe('GuideFooter', () => {
  it('marks the current dot and forwards page selection, skip and next', () => {
    const props = fixture(); const root = render(props); const dots = elements(root).filter((node) => String(node.props.className).includes('guide-nav-dot '));
    expect(dots).toHaveLength(3); expect(dots[0].props.className).toContain('active'); invoke(dots[2], 'onClick'); expect(props.onSelectPage).toHaveBeenCalledWith(2);
    invoke(byClass(root, 'guide-btn-secondary'), 'onClick'); expect(props.onFinish).toHaveBeenCalledOnce();
    invoke(byClass(root, 'guide-btn-primary'), 'onClick'); expect(props.onNext).toHaveBeenCalledOnce(); expect(text(root)).not.toContain('guide.actions.prev');
  });
  it('removes skip on last page and exposes previous plus start', () => {
    const props = fixture(); props.page = 2; props.isLast = true; const root = render(props);
    expect(text(root)).not.toContain('guide.actions.skip'); expect(text(root)).toContain('guide.actions.start');
    invoke(byClass(root, 'guide-btn-secondary'), 'onClick'); expect(props.onPrev).toHaveBeenCalledOnce();
  });
  it('handles a single-page guide without dots outside its page range', () => { const props = fixture(); props.pageCount = 1; props.isLast = true; expect(elements(render(props)).filter((node) => node.props['aria-label'] === 'guide.nav.pageAria')).toHaveLength(1); });
});
