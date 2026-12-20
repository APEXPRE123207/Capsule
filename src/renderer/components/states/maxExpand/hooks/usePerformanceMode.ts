

import { useEffect, useState } from 'react';
import {
  MAXEXPAND_PERFORMANCE_MODE_STORE_KEY,
  cacheMaxExpandPerformanceModeEnabled,
  normalizeMaxExpandPerformanceModeEnabled,
  readCachedMaxExpandPerformanceModeEnabled,
} from '../components/setting/utils/performanceSettings';

export function usePerformanceMode(): boolean {
  const [enabled, setEnabled] = useState(readCachedMaxExpandPerformanceModeEnabled);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(MAXEXPAND_PERFORMANCE_MODE_STORE_KEY).then((value) => {
      if (cancelled) return;
      const normalized = normalizeMaxExpandPerformanceModeEnabled(value);
      cacheMaxExpandPerformanceModeEnabled(normalized);
      setEnabled(normalized);
    }).catch(() => { });
    const unsubscribe = window.api.onSettingsChanged((channel: string, value: unknown) => {
      if (cancelled) return;
      if (channel === `store:${MAXEXPAND_PERFORMANCE_MODE_STORE_KEY}`) {
        const normalized = normalizeMaxExpandPerformanceModeEnabled(value);
        cacheMaxExpandPerformanceModeEnabled(normalized);
        setEnabled(normalized);
      }
    });
    const handleLocalChange = (event: Event): void => {
      if (cancelled) return;
      const normalized = normalizeMaxExpandPerformanceModeEnabled((event as CustomEvent).detail);
      cacheMaxExpandPerformanceModeEnabled(normalized);
      setEnabled(normalized);
    };
    window.addEventListener('maxexpand-performance-mode-changed', handleLocalChange);
    return () => {
      cancelled = true;
      unsubscribe();
      window.removeEventListener('maxexpand-performance-mode-changed', handleLocalChange);
    };
  }, []);

  return enabled;
}
