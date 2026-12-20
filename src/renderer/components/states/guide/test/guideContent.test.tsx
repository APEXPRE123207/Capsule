



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { elements, find, invoke } from '../../test/tree';

import { GuideContent } from '../GuideContent';

import { GuideStaticPage } from '../components/GuideStaticPage';
import { GuideInteractivePage } from '../components/GuideInteractivePage';
import { GuideFooter } from '../components/GuideFooter';
import type { TreeElement } from '../../test/tree';
// 直接调用组件的测试保留选择器，避免使用外部 React dispatcher。
vi.mock('zustand/react/shallow', () => ({ useShallow: (selector: unknown) => selector }));
vi.mock('../../../../utils/theme', () => ({ getThemeMode: () => 'dark', setThemeMode: vi.fn() }));
const slots = vi.hoisted(() => ({ cursor: 0, values: [] as unknown[], effects: [] as Array<() => unknown> }));
vi.mock('react', async (importOriginal) => { const actual = await importOriginal<typeof import('react')>(); const { mockHooks } = await import('../../test/hooks'); return mockHooks(actual, slots); });
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }) }));
beforeEach(() => { slots.cursor = 0; slots.values = []; slots.effects = []; });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
const model = vi.hoisted(() => ({ store: { setIdle: vi.fn(), setLogin: vi.fn(), setRegister: vi.fn() }, nav: { page: 0, setPage: vi.fn(), cardIndex: 0, animDirRef: { current: 'up' }, isLast: false, handleCardWheel: vi.fn(), handlePrev: vi.fn(), handleNext: vi.fn(), resetGuideState: vi.fn() }, mode: 'island' }));
vi.mock('../../../../store/slices', () => ({ default: () => model.store }));
vi.mock('../hooks/useGuideNavigation', () => ({ useGuideNavigation: () => model.nav }));
vi.mock('../../../../utils/userAccount', () => ({ readLocalToken: () => '' }));
vi.mock('../utils/guideContentUtils', () => ({ readStandaloneWindowMode: () => Promise.resolve(model.mode), STANDALONE_WINDOW_ACTIVE_TAB_STORE_KEY: 'active-tab', STANDALONE_WINDOW_AUTH_INTENT_STORE_KEY: 'auth-intent', extractDominantColor: () => Promise.resolve([1, 2, 3]) }));
vi.mock('../../../../i18n', () => ({ default: { t: (key: string) => key } }));
beforeEach(() => { model.nav.page = 0; model.mode = 'island'; });
describe('GuideContent', () => {
  it('renders static welcome and forwards footer navigation', () => { const root = ((GuideContent() as TreeElement)); expect(find(root, (node) => node.type === GuideStaticPage).props.current).toMatchObject({ imageSrc: '../svg/app/eisland.svg' }); const footer = find(root, (node) => node.type === GuideFooter); invoke(footer, 'onSelectPage', 2); expect(model.nav.setPage).toHaveBeenCalledWith(2); invoke(footer, 'onPrev'); expect(model.nav.handlePrev).toHaveBeenCalledOnce(); });
  it.each([1, 2, 3, 4])('renders interactive section %i with matching demo', (page) => { model.nav.page = page; const root = ((GuideContent() as TreeElement)); const content = find(root, (node) => node.type === GuideInteractivePage); expect(content.props.cards).toBeInstanceOf(Array); expect(content.props.onWheel).toBe(model.nav.handleCardWheel); const mini = invoke(content, 'renderMini', 0); expect(elements(mini as ReturnType<typeof createElement>)[0].props.demo).toBeDefined(); });
  it('finishes guide by resetting navigation and returning idle', () => { const updaterVersion = vi.fn().mockResolvedValue('1.0'); const storeWrite = vi.fn().mockResolvedValue(true); vi.stubGlobal('window', { api: { updaterVersion, storeWrite } }); invoke(find(((GuideContent() as TreeElement)), (node) => node.type === GuideFooter), 'onFinish'); expect(model.nav.resetGuideState).toHaveBeenCalledOnce(); expect(model.store.setIdle).toHaveBeenCalledWith(true); vi.unstubAllGlobals(); });
  it('opens requested login and register flows from auth guide', async () => { model.nav.page = 5; const content = find(((GuideContent() as TreeElement)), (node) => node.type === GuideStaticPage); invoke(content, 'onAuthLogin'); invoke(content, 'onAuthRegister'); await Promise.resolve(); expect(model.store.setLogin).toHaveBeenCalledOnce(); expect(model.store.setRegister).toHaveBeenCalledOnce(); });
});
