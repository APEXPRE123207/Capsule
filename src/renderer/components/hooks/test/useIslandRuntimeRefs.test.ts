



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lifecycleHooks, resetLifecycle } from '../../components/test/contentLifecycleHarness';
import { hookMocks } from '../../test/elementHarness';
import { renderWithHooks, runEffects, unmountHooks } from '../../states/register/hooks/test/authHookHarness';
import { useIslandRuntimeRefs } from '../useIslandRuntimeRefs';
import type { NotificationData } from '../../../store/types';
vi.mock('react', async (load) => ({ ...(await load<typeof import('react')>()), ...hookMocks, ...lifecycleHooks, useLayoutEffect: lifecycleHooks.useEffect }));
beforeEach(resetLifecycle);
afterEach(unmountHooks);
describe('useIslandRuntimeRefs 实际共享引用', () => {
  it('初始化所有运行时引用为明确默认值', () => {
    const setNotification = vi.fn<(data: NotificationData) => void>();
    const result = renderWithHooks(() => useIslandRuntimeRefs({ setNotification })); runEffects();
    expect(Object.fromEntries((Object.keys(result) as (keyof typeof result)[]).map((key) => [key, result[key].current]))).toEqual({
      setNotificationRef: setNotification,
      initRef: false, isHoveringRef: false, enterTimerRef: null, leaveTimerRef: null,
      expandLeaveIdleRef: false, maxExpandLeaveIdleRef: false, idleClickExpandRef: false,
      pendingAnnouncementAfterGuideRef: false, pendingAnnouncementAppVersionRef: '', startupAutoCheckHandledRef: false,
      autoDimEnabledRef: false, autoDimDelayRef: 10, positionLockedRef: false,
    });
  });
  it('重新求值保留已有引用与外部状态，布局提交后更新通知回调', () => {
    const first = vi.fn<(data: NotificationData) => void>(); const second = vi.fn<(data: NotificationData) => void>();
    const previous = renderWithHooks(() => useIslandRuntimeRefs({ setNotification: first })); runEffects();
    previous.initRef.current = true; previous.autoDimDelayRef.current = 20; previous.pendingAnnouncementAppVersionRef.current = '1.0';
    const result = renderWithHooks(() => useIslandRuntimeRefs({ setNotification: second }));
    Object.entries(previous).forEach(([key, ref]) => { expect(result[key as keyof typeof result]).toBe(ref); });
    expect(result.setNotificationRef.current).toBe(first); runEffects(); result.setNotificationRef.current({ title: 'Title', body: 'Body' });
    expect(second).toHaveBeenCalledWith({ title: 'Title', body: 'Body' }); expect(first).not.toHaveBeenCalled();
    expect(result.initRef.current).toBe(true); expect(result.autoDimDelayRef.current).toBe(20); expect(result.pendingAnnouncementAppVersionRef.current).toBe('1.0');
  });
});
