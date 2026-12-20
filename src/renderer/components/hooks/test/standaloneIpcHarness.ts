

import { vi } from 'vitest';
import { resetLifecycle } from '../../components/test/contentLifecycleHarness';

type SettingsListener = Parameters<Window['api']['onSettingsChanged']>[0];
export const values = new Map<string, unknown>();
const listeners = new Set<SettingsListener>();
export const ipc = {
  storeRead: vi.fn<Window['api']['storeRead']>(),
  storeWrite: vi.fn<Window['api']['storeWrite']>(),
  loadWallpaperFile: vi.fn<Window['api']['loadWallpaperFile']>(),
  onSettingsChanged: vi.fn<Window['api']['onSettingsChanged']>(),
};
export let surface: EventTarget;

export function resetStandalone(): void {
  resetLifecycle(); vi.clearAllMocks(); values.clear(); listeners.clear();
  ipc.storeRead.mockReset().mockImplementation((key) => Promise.resolve(values.get(key)));
  ipc.storeWrite.mockReset().mockResolvedValue(true);
  ipc.loadWallpaperFile.mockReset().mockResolvedValue('data:image/png;base64,local');
  ipc.onSettingsChanged.mockReset().mockImplementation((listener) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  });
  surface = new EventTarget();
  vi.stubGlobal('window', Object.assign(surface, { api: ipc, location: { hostname: 'localhost' } }));
}

export function broadcast(channel: string, value: unknown): void {
  [...listeners].forEach((listener) => { listener(channel, value); });
}

export async function settleBackground(): Promise<void> {
  for (let index = 0; index < 12; index++) {
    // eslint-disable-next-line no-await-in-loop
    await Promise.resolve();
  }
}

export function deferredBackground<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((accept) => { resolve = accept; });
  return { promise, resolve };
}
