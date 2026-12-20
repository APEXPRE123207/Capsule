



import { beforeEach, describe, expect, it, vi } from 'vitest';
import { lifecycleHooks, resetLifecycle } from '../../components/test/contentLifecycleHarness';
import { hookMocks } from '../../test/elementHarness';
import { renderWithHooks } from '../../states/register/hooks/test/authHookHarness';
import { useIslandShellPresentation } from '../useIslandShellPresentation';
vi.mock('react', async (load) => ({ ...(await load<typeof import('react')>()), ...hookMocks, ...lifecycleHooks }));
beforeEach(resetLifecycle);
type Options = Parameters<typeof useIslandShellPresentation>[0];
const base: Options = { state: 'idle', morphing: false, fromState: '', showGlow: null, springAnimation: false, animationSpeed: 'medium', shapeMode: 'notch', dominantColor: [1, 2, 3] };
describe('useIslandShellPresentation 实际展示值', () => {
  it('idle 显式标记收拢目标且无 glow 样式', () => {
    const result = renderWithHooks(() => useIslandShellPresentation(base));
    expect(result.shellClassName).toBe('island-shell shape-notch corners-rounded idle speed-medium'); expect(result.shellStyle).toBeUndefined();
  });
  it('组合真实状态、变形来源、暂停、弹簧与形状参数', () => {
    const input: Options = { ...base, state: 'hover', morphing: true, fromState: 'lyrics', showGlow: 'paused', springAnimation: true, animationSpeed: 'fast', shapeMode: 'pill' };
    const result = renderWithHooks(() => useIslandShellPresentation(input));
    expect(result.shellClassName).toBe('island-shell shape-pill corners-rounded hover morphing from-lyrics music-glow music-paused spring-animation speed-fast');
    expect(result.shellStyle).toEqual({ '--glow-r': 1, '--glow-g': 2, '--glow-b': 3 });
  });
  it('播放 glow 与暂停区分，主色更新只改变样式，关闭 glow 清除样式', () => {
    const input: Options = { ...base, showGlow: 'playing' };
    const first = renderWithHooks(() => useIslandShellPresentation(input));
    expect(first.shellClassName).toContain('music-glow'); expect(first.shellClassName).not.toContain('music-paused');
    const next = renderWithHooks(() => useIslandShellPresentation({ ...input, dominantColor: [7, 8, 9] }));
    expect(next.shellClassName).toBe(first.shellClassName); expect(next.shellStyle).toEqual({ '--glow-r': 7, '--glow-g': 8, '--glow-b': 9 });
    expect(renderWithHooks(() => useIslandShellPresentation(base)).shellStyle).toBeUndefined();
  });
});
