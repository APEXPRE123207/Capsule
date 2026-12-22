


import { afterEach, expect, it, vi } from 'vitest';
afterEach(() => vi.unstubAllGlobals());
it.each([
  { current: 'standalone', legacy: null, expected: 'standalone' },
  { current: 'integrated', legacy: 'standalone', expected: 'standalone' },
  { current: null, legacy: 'integrated', expected: 'integrated' },
  { current: 'reject', legacy: null, expected: 'integrated' },
  { current: null, legacy: 'reject', expected: 'integrated' },
])('resolves current=$current and legacy=$legacy through actual startup parsing', async ({ current, legacy, expected }) => {
  vi.resetModules();
  const storeRead = vi.fn((key: string) => {
    const value = key === 'standalone-window-mode' ? current : legacy;
    return value === 'reject' ? Promise.reject(new Error('IPC failed')) : Promise.resolve(value);
  });
  vi.stubGlobal('window', { api: { storeRead } }); const mode = await import('../shellConstants');
  await mode.getStartupModeReady(); expect(mode.isStartupModeResolved()).toBe(true); expect(mode.getStartupMode()).toBe(expected);
  expect(storeRead).toHaveBeenCalledTimes(current === 'standalone' || current === 'reject' ? 1 : 2);
});
it.each([{}, { api: {} }])('handles missing preload: %s', async (nativeWindow) => {
  vi.resetModules(); vi.stubGlobal('window', nativeWindow); const mode = await import('../shellConstants');
  await mode.getStartupModeReady(); expect(mode.getStartupMode()).toBe('integrated'); expect(mode.isStartupModeResolved()).toBe(true);
});
