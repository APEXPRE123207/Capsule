



import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { IslandContentActivityContext, useIslandContentActive } from '../islandContentActivity';

/**
 * 将真实公开 Hook 的上下文值渲染为可断言状态。
 * @returns 活跃状态标记。
 */
function ActivityProbe() {
  const active = useIslandContentActive();
  return createElement('span', { 'data-active': active }, active ? 'active' : 'paused');
}

describe('content activity context', () => {
  it('defaults to active for a page without a surrounding transition', () => {
    expect(renderToStaticMarkup(createElement(ActivityProbe))).toBe('<span data-active="true">active</span>');
  });
  it.each([true, false])('reads actual Provider state active=%s', (value) => {
    const tree = createElement(IslandContentActivityContext.Provider, { value }, createElement(ActivityProbe));
    expect(renderToStaticMarkup(tree)).toBe(value ? '<span data-active="true">active</span>' : '<span data-active="false">paused</span>');
  });
});
