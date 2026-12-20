



import { describe, expect, it, vi } from 'vitest';
import { render, value } from '../../../maxExpand/test/componentHarness';
import { ExpandedTransitionLoading } from '../ExpandedTransitionLoading';
import IslandPageLoading from '../../../../components/islandPageLoading';
import type { ExpandTab } from '../../../../../store/types';

const mocks = vi.hoisted<{ tab: ExpandTab; performance: boolean }>(() => ({ tab: 'hover', performance: false }));
vi.mock('../../../../../store/isLandStore', () => ({ default: (selector: (state: { expandTab: ExpandTab }) => unknown) => selector({ expandTab: mocks.tab }) }));
vi.mock('../../../maxExpand/hooks/usePerformanceMode', () => ({ usePerformanceMode: () => mocks.performance }));

describe('ExpandedTransitionLoading', () => {
  it.each(['hover', 'overview', 'song', 'tools', 'translation', 'performanceMonitor', 'agentUsage'] as const)('页面 %s 使用正确标题及说明', (tab) => {
    mocks.tab = tab;
    const tree = render(ExpandedTransitionLoading);
    const expected = tab === 'hover' ? 'overview' : tab;
    expect(value(tree, IslandPageLoading, 'title')).toContain(`expanded.nav.${expected}`);
    expect(value(tree, IslandPageLoading, 'description')).toBe(`expanded.loadingDescriptions.${expected}`);
  });
  it.each([true, false])('性能模式 %s 转发至加载组件', (performance) => {
    mocks.performance = performance;
    expect(value(render(ExpandedTransitionLoading), IslandPageLoading, 'performanceModeEnabled')).toBe(performance);
  });
});
