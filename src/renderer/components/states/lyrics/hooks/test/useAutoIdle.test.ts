



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lifecycleHooks, renderWithHooks, runEffects, unmountHooks } from '../../../../components/test/contentLifecycleHarness';
import { hookMocks } from '../../../../test/elementHarness';
import useIslandStore from '../../../../../store/slices';
import { useAutoIdle } from '../useAutoIdle';
import { resetStandalone, surface } from '../../../../hooks/test/standaloneIpcHarness';
vi.hoisted(() => { vi.stubGlobal('window', Object.assign(new EventTarget(), { location: { hostname: 'localhost' } })); });
vi.mock('react', async (load) => ({ ...(await load<typeof import('react')>()), ...hookMocks, ...lifecycleHooks }));
const collapseWindow = vi.fn(); const enableMousePassthrough = vi.fn();
beforeEach(() => {
  resetStandalone(); vi.stubGlobal('window', Object.assign(surface, { api: { collapseWindow, enableMousePassthrough } }));
  useIslandStore.setState({ state: 'lyrics', uiStateLocked: false });
});
afterEach(() => { unmountHooks(); vi.unstubAllGlobals(); });
describe('真实歌词播放状态回退', () => {
  it.each([
    { playing: false, idle: true },
    { playing: true, idle: false },
  ])('播放$playing时触发idle=$idle（没有歌词也保持歌词状态，以前奏样式显示歌名）', ({ playing, idle }) => {
    renderWithHooks(() => useAutoIdle(playing, useIslandStore.getState().setIdle)); runEffects();
    expect(useIslandStore.getState().state).toBe(idle ? 'idle' : 'lyrics'); expect(collapseWindow).toHaveBeenCalledTimes(idle ? 1 : 0);
  });
  it('同一输入不重复执行窗口动作，播放停止的最新依赖才触发真实idle', () => {
    const { setIdle } = useIslandStore.getState();
    renderWithHooks(() => useAutoIdle(true, setIdle)); runEffects();
    renderWithHooks(() => useAutoIdle(true, setIdle)); runEffects(); expect(collapseWindow).not.toHaveBeenCalled();
    renderWithHooks(() => useAutoIdle(false, setIdle)); runEffects();
    expect(useIslandStore.getState().state).toBe('idle'); expect(collapseWindow).toHaveBeenCalledOnce();
  });
});
