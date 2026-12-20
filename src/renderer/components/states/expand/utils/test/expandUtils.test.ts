



import { describe, expect, it } from 'vitest';
import { buildNavDots, getVisibleExpandTabs, resolveLoadingTab, resolveSlideDirection } from '../expandUtils';

describe('expandUtils', () => {
  it('导航点以 hover 开头，跳过隐藏页，最大展开入口仅在可用时追加', () => {
    const layout = [{ id: 'overview', visible: true }, { id: 'song', visible: false }, { id: 'tools', visible: true }];
    expect(buildNavDots(layout, true)).toEqual(['hover', 'overview', 'tools', 'maxExpand']);
    expect(buildNavDots(layout, false)).toEqual(['hover', 'overview', 'tools']);
    expect(buildNavDots([], false)).toEqual(['hover']);
  });

  it('可见展开页排除 hover 与最大展开入口', () => {
    expect(getVisibleExpandTabs(['hover', 'song', 'maxExpand'])).toEqual(['song']);
  });

  it('按导航点顺序判断方向，原地切换视为前进', () => {
    const dots = buildNavDots([{ id: 'overview', visible: true }, { id: 'song', visible: true }], true);
    expect(resolveSlideDirection(dots, 'overview', 'song')).toBe('right');
    expect(resolveSlideDirection(dots, 'song', 'overview')).toBe('left');
    expect(resolveSlideDirection(dots, 'song', 'song')).toBe('right');
  });

  it('hover 的加载反馈回退为总览，其余页保持不变', () => {
    expect(resolveLoadingTab('hover')).toBe('overview');
    expect(resolveLoadingTab('agentUsage')).toBe('agentUsage');
  });
});
