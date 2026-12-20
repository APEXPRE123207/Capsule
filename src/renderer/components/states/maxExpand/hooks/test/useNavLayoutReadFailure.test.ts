



import { afterEach, expect, it, vi } from 'vitest';
import { useNavLayout } from '../useNavLayout';
import { flushHookEffects, renderHook, resetHook, settleHook, unmountHook } from '../../../../hooks/test/startupHookHarness';

vi.mock('react', async (original) => {
  const actual = await original<typeof import('react')>();
  const { createHookReactMock } = await import('../../../../hooks/test/startupHookHarness');
  return createHookReactMock(actual);
});

afterEach(() => {
  unmountHook();
  vi.unstubAllGlobals();
});

it('读取拒绝保留未加载状态，本地真实事件可恢复且卸载后无状态写入', async () => {
  resetHook();
  const off = vi.fn<() => void>();
  const storeRead = vi.fn<(key: string) => Promise<unknown>>().mockRejectedValue(new Error('native store blocked'));
  let receive: (channel: string, value: unknown) => void = () => undefined;
  const browser = Object.assign(new EventTarget(), {
    api: {
      storeRead, onSettingsChanged: (callback: typeof receive) => {
        receive = callback;
        return off;
      }
    }
  });
  vi.stubGlobal('window', browser);
  expect(renderHook(useNavLayout)).toEqual({ navLayoutConfig: [], navLayoutLoaded: false });
  flushHookEffects();
  await settleHook();
  expect(renderHook(useNavLayout)).toEqual({ navLayoutConfig: [], navLayoutLoaded: false });
  receive('store:unrelated-setting', [{ id: 'todo', visible: false }]);
  expect(renderHook(useNavLayout)).toEqual({ navLayoutConfig: [], navLayoutLoaded: false });
  browser.dispatchEvent(new CustomEvent('maxexpand-nav-layout-changed', { detail: [{ id: 'memo', visible: true }, { id: 'invalid-cache', visible: true }] }));
  const loaded = renderHook(useNavLayout);
  expect(loaded.navLayoutLoaded).toBe(true);
  expect(loaded.navLayoutConfig[0]).toEqual({ id: 'memo', visible: true });
  expect(loaded.navLayoutConfig.some((item) => String(item.id) === 'invalid-cache')).toBe(false);
  unmountHook();
  browser.dispatchEvent(new CustomEvent('maxexpand-nav-layout-changed', { detail: [{ id: 'todo', visible: false }] }));
  expect(renderHook(useNavLayout)).toEqual(loaded);
  expect(off).toHaveBeenCalledOnce();
});
