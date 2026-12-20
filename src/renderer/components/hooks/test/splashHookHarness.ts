

import { vi } from 'vitest';
import { resetLifecycle } from '../../components/test/contentLifecycleHarness';
export let events: EventTarget;
export const removals = new Map<string, ReturnType<typeof vi.fn>>();
export const ipc = {
  on: vi.fn((channel: string, callback: () => void) => {
    const listener = (): void => { callback(); };
    events.addEventListener(channel, listener);
    const remove = vi.fn(() => { events.removeEventListener(channel, listener); });
    removals.set(channel, remove); return remove;
  }),
  send: vi.fn<(channel: string) => void>(),
};

export function resetSplashBoundary(): void {
  resetLifecycle(); vi.clearAllMocks(); removals.clear(); events = new EventTarget();
  vi.stubGlobal('window', { desktop: ipc });
}

export function splashEvent(channel: string): void {
  events.dispatchEvent(new Event(channel));
}
