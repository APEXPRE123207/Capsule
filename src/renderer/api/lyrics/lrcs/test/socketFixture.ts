

import { vi } from 'vitest';

export default function createSocketFixture() {
  const sockets: FixtureSocket[] = [];
  class FixtureSocket {
    onopen: (() => void) | null = null;

    onmessage: ((event: { data: unknown }) => void) | null = null;

    onerror: (() => void) | null = null;

    onclose: (() => void) | null = null;

    readyState = 1;

    closingError = false;

    url: string;

    constructor(url: string) {
      this.url = url;
      sockets.push(this);
    }

    close(): void {
      if (this.readyState !== 1) return;
      this.readyState = 2;
      queueMicrotask(() => {
        this.readyState = 3;
        if (this.closingError) this.onerror?.();
        this.onclose?.();
      });
    }

    emit(type: 'open' | 'message' | 'error' | 'close', data?: unknown): void {
      if (this.readyState !== 1) return;
      if (type === 'open') this.onopen?.();
      if (type === 'message') this.onmessage?.({ data });
      if (type === 'error') { this.onerror?.(); this.close(); }
      if (type === 'close') { this.readyState = 3; this.onclose?.(); }
    }
  }
  vi.stubGlobal('WebSocket', FixtureSocket);
  vi.spyOn(console, 'log').mockImplementation(() => { });
  vi.spyOn(console, 'warn').mockImplementation(() => { });
  vi.spyOn(console, 'error').mockImplementation(() => { });
  return sockets;
}
