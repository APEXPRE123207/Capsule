



import { beforeEach, describe, expect, it, vi } from 'vitest';
import { lifecycleHooks, renderWithHooks, resetLifecycle, runEffects } from '../../../test/contentLifecycleHarness';
import { elements } from '../../../../test/elementHarness';
import { ProcessIndicator } from '../ProcessIndicator';

vi.mock('react', async (load) => ({
  ...await load<typeof import('react')>(), ...lifecycleHooks, useLayoutEffect: lifecycleHooks.useEffect,
}));

/** 布局提交后保存真实进度，再从实际元素读取各段 class。
 * @param total - 可见步骤数。
 * @param current - 当前步骤索引。
 * @returns 实际子段状态class。
 */
function render(total: number, current: number): string[] {
  const tree = renderWithHooks(() => ProcessIndicator({ total, current }));
  runEffects();
  return elements(tree).filter(({ props }) => String(props.className).startsWith('process-indicator-segment')).map(({ props }) => String(props.className));
}

describe('进度指示器真实Hook布局状态和动画', () => {
  beforeEach(resetLifecycle);

  it('首次挂载无动画，前进和后退对真实分段增加enter/exit', () => {
    expect(render(4, 0)).toEqual([
      'process-indicator-segment active', 'process-indicator-segment inactive',
      'process-indicator-segment inactive', 'process-indicator-segment inactive',
    ]);
    expect(render(4, 2)).toEqual([
      'process-indicator-segment completed', 'process-indicator-segment completed enter',
      'process-indicator-segment active enter', 'process-indicator-segment inactive',
    ]);
    expect(render(4, 1)).toEqual([
      'process-indicator-segment completed', 'process-indicator-segment active',
      'process-indicator-segment inactive exit', 'process-indicator-segment inactive',
    ]);
  });

  it('步数改变重置上一布局进度，相同步骤不重复动画', () => {
    render(4, 2);
    expect(render(3, 1)).toEqual([
      'process-indicator-segment completed', 'process-indicator-segment active', 'process-indicator-segment inactive',
    ]);
    expect(render(3, 1)).toEqual([
      'process-indicator-segment completed', 'process-indicator-segment active', 'process-indicator-segment inactive',
    ]);
  });
});
