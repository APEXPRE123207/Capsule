

import { vi } from 'vitest';

export default function installStorage() {
  const values = new Map<string, string>();
  const get = vi.fn<(key: string) => string | null>().mockImplementation((key) => values.get(key) ?? null);
  const set = vi.fn<(key: string, value: string) => void>().mockImplementation((key, value) => {
    values.set(key, value);
  });
  const listeners: ((event: {
    key: string | null;
  }) => void)[] = [];
  const listen = vi.fn<(name: string, callback: (event: {
    key: string | null;
  }) => void) => void>().mockImplementation((name, callback) => {
    if (name === 'storage') listeners.push(callback);
  });
  const storage = {
    getItem: get,
    setItem: set
  };
  vi.stubGlobal('localStorage', storage);
  vi.stubGlobal('window', {
    localStorage: storage,
    addEventListener: listen,
    location: {
      pathname: '/index.html'
    }
  });
  return {
    values,
    get,
    set,
    storage,
    listen,
    listeners
  };
}
