



import { createInstance } from 'i18next';
import { describe, expect, it, vi } from 'vitest';
import { findElement, invoke } from '../../../../test/elementHarness';
import { HoverForm } from '../HoverForm';

vi.hoisted(() => {
  const localStorage = { getItem: () => null, setItem: () => undefined };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: localStorage });
  Object.defineProperty(globalThis, 'window', {
    configurable: true, value: Object.assign(new EventTarget(), {
      localStorage, api: {}, location: { hostname: 'localhost' },
      matchMedia: () => ({ matches: false, addEventListener: () => undefined }),
    })
  });
});
const i18n = createInstance();
await i18n.init({ lng: 'zh-CN', resources: {}, fallbackLng: false });

describe('悬浮页公开事件', () => {
  it('点击内容体拦截冒泡且不切换页面或展开岛', () => {
    const setHoverTab = vi.fn();
    const setExpanded = vi.fn();
    const tree = HoverForm({
      setHoverTab, setExpanded, fullTimeStr: '10:00', lunarStr: '初一',
      t: i18n.t, hoverTab: 'time', contentRef: { current: null }, getDotLabel: (tab) => tab
    });
    const stopPropagation = vi.fn();
    invoke(findElement(tree, (node) => node.props.className === 'hover-tab-content'), 'onClick', { stopPropagation });
    expect(stopPropagation).toHaveBeenCalledOnce();
    expect(setHoverTab).not.toHaveBeenCalled();
    expect(setExpanded).not.toHaveBeenCalled();
  });
});
