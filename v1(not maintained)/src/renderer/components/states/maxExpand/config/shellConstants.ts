

import type { MaxExpandTab } from '../../../../store/types';

export type NavDotId = MaxExpandTab | 'expanded';

let _startupMode: 'integrated' | 'standalone' = 'integrated';
let _startupModeResolved = false;

const _startupModeReady: Promise<void> = (window.api?.storeRead?.('standalone-window-mode') ?? Promise.resolve(null))
  .then((data: unknown) => {
    if (data === 'standalone') {
      _startupMode = 'standalone';
      return;
    }
    return window.api?.storeRead?.('countdown-window-mode').then((legacyMode: unknown) => {
      if (legacyMode === 'standalone') _startupMode = 'standalone';
    }).catch(() => { });
  })
  .catch(() => { })
  .finally(() => { _startupModeResolved = true; });

export function getStartupMode(): 'integrated' | 'standalone' {
  return _startupMode;
}

export function isStartupModeResolved(): boolean {
  return _startupModeResolved;
}

export function getStartupModeReady(): Promise<void> {
  return _startupModeReady;
}
