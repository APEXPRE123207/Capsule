



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useIslandCornerStyle } from '../useIslandCornerStyle';
import { renderWithHooks, resetLifecycle, runEffects, unmountHooks } from '../../states/maxExpand/components/setting/components/app/components/test/themeHookHarness';
vi.mock('react', async (original) => ({
  ...(await original<typeof import('react')>()),
  ...(await import('../../test/elementHarness')).hookMocks,
  ...(await import('../../states/maxExpand/components/setting/components/app/components/test/themeHookHarness')).lifecycleHooks,
}));
const api = {
  storeRead: vi.fn<() => Promise<unknown>>(),
  storeWrite: vi.fn<(key: string, value: unknown) => Promise<boolean>>(),
  onSettingsChanged: vi.fn<(callback: (channel: string, value: unknown) => void) => () => void>(),
};
/**
 * 求值实际 Hook 并保留状态与生命周期。
 * @returns 当前 Hook 的状态与保存函数。
 */
function render() { return renderWithHooks(useIslandCornerStyle); }

async function settle(): Promise<void> { await Promise.resolve(); await Promise.resolve(); }
beforeEach(() => {
  resetLifecycle();
  vi.resetAllMocks();
  api.storeRead.mockResolvedValue('rounded');
  api.storeWrite.mockResolvedValue(true);
  api.onSettingsChanged.mockReturnValue(vi.fn());
  vi.stubGlobal('window', { api });
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('committed corner styles', () => {
  it.each(['false', 'rejection'])('retains the committed style and exposes %s save failures', async (failure) => {
    render(); runEffects(); await settle();
    if (failure === 'false') api.storeWrite.mockResolvedValue(false);
    else api.storeWrite.mockRejectedValue(new Error('disk full'));
    render()[1]('concave');
    await settle();
    expect(render()[0]).toBe('rounded');
    expect(render()[2]).toBe(true);
    expect(api.storeWrite).toHaveBeenCalledWith('island-corner-style', 'concave');
  });
  it('uses the main-process broadcast instead of displaying an uncommitted local preview', async () => {
    render(); runEffects(); await settle();
    render()[1]('concave');
    expect(render()[0]).toBe('rounded');
    api.onSettingsChanged.mock.calls[0][0]('store:island-corner-style', 'concave');
    await settle();
    expect(render()[0]).toBe('concave');
    expect(render()[2]).toBe(false);
  });
  it('ignores a stale failure after a newer selection succeeds', async () => {
    let rejectOld: (error: Error) => void = () => { };
    api.storeWrite.mockImplementationOnce(() => new Promise((resolve, reject) => { void resolve; rejectOld = reject; }));
    render(); runEffects(); await settle();
    render()[1]('concave');
    render()[1]('rounded');
    api.onSettingsChanged.mock.calls[0][0]('store:island-corner-style', 'rounded');
    await settle();
    rejectOld(new Error('old save failed'));
    await settle();
    expect(render()[0]).toBe('rounded');
    expect(render()[2]).toBe(false);
  });
  it('does not update error state after unmount', async () => {
    let resolveSave: (saved: boolean) => void = () => { };
    api.storeWrite.mockImplementation(() => new Promise((resolve) => { resolveSave = resolve; }));
    render(); runEffects(); await settle();
    render()[1]('concave');
    unmountHooks();
    resolveSave(false); await settle();
    expect(render()[2]).toBe(false);
  });
});
