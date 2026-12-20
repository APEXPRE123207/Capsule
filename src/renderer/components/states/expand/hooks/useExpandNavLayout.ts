

/**
 * @file useExpandNavLayout.ts
       
 */

import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_EXPAND_NAV_LAYOUT,
  DEFAULT_MAXEXPAND_NAV_LAYOUT,
  EXPAND_NAV_LAYOUT_STORE_KEY,
  MAXEXPAND_NAV_LAYOUT_STORE_KEY,
  normalizeExpandNavLayoutConfig,
  normalizeMaxExpandNavLayoutConfig,
  type ExpandNavLayoutConfig,
  type MaxExpandNavLayoutConfig,
} from '../../maxExpand/components/setting/utils/settingsConfig';
import {
  MAXEXPAND_PERFORMANCE_MODE_STORE_KEY,
  cacheMaxExpandPerformanceModeEnabled,
  normalizeMaxExpandPerformanceModeEnabled,
  readCachedMaxExpandPerformanceModeEnabled,
} from '../../maxExpand/components/setting/utils/performanceSettings';
import { preloadMaxExpandContentEager } from '../../maxExpand/maxExpandContentEagerLoader';

export function useExpandNavLayout() {
  const [navLayoutConfig, setNavLayoutConfig] = useState<ExpandNavLayoutConfig>(DEFAULT_EXPAND_NAV_LAYOUT);
  const [maxExpandNavLayoutConfig, setMaxExpandNavLayoutConfig] = useState<MaxExpandNavLayoutConfig>(DEFAULT_MAXEXPAND_NAV_LAYOUT);
  const [maxExpandPerformanceModeEnabled, setMaxExpandPerformanceModeEnabled] = useState(readCachedMaxExpandPerformanceModeEnabled);

  const preloadEagerWhenPerformanceModeDisabled = useCallback((): void => {
    if (!maxExpandPerformanceModeEnabled) {
      preloadMaxExpandContentEager();
    }
  }, [maxExpandPerformanceModeEnabled]);

  useEffect(() => {
    let cancelled = false;

    window.api.storeRead(EXPAND_NAV_LAYOUT_STORE_KEY).then((data: unknown) => {
      if (cancelled) return;
      setNavLayoutConfig(normalizeExpandNavLayoutConfig(data));
    }).catch(() => { });
    const unsubExpand = window.api.onSettingsChanged((channel: string, value: unknown) => {
      if (cancelled) return;
      if (channel === `store:${EXPAND_NAV_LAYOUT_STORE_KEY}`) {
        setNavLayoutConfig(normalizeExpandNavLayoutConfig(value));
      }
    });
    const handleLocalExpandLayoutChange = (e: Event): void => {
      if (cancelled) return;
      const detail = (e as CustomEvent).detail;
      setNavLayoutConfig(normalizeExpandNavLayoutConfig(detail));
    };
    window.addEventListener('expand-nav-layout-changed', handleLocalExpandLayoutChange);

    window.api.storeRead(MAXEXPAND_NAV_LAYOUT_STORE_KEY).then((data: unknown) => {
      if (cancelled) return;
      setMaxExpandNavLayoutConfig(normalizeMaxExpandNavLayoutConfig(data));
    }).catch(() => { });
    const unsubMaxExpand = window.api.onSettingsChanged((channel: string, value: unknown) => {
      if (cancelled) return;
      if (channel === `store:${MAXEXPAND_NAV_LAYOUT_STORE_KEY}`) {
        setMaxExpandNavLayoutConfig(normalizeMaxExpandNavLayoutConfig(value));
      }
    });
    const handleLocalMaxExpandLayoutChange = (e: Event): void => {
      if (cancelled) return;
      const detail = (e as CustomEvent).detail;
      setMaxExpandNavLayoutConfig(normalizeMaxExpandNavLayoutConfig(detail));
    };
    window.addEventListener('maxexpand-nav-layout-changed', handleLocalMaxExpandLayoutChange);

    if (!readCachedMaxExpandPerformanceModeEnabled()) {
      preloadMaxExpandContentEager();
    }
    window.api.storeRead(MAXEXPAND_PERFORMANCE_MODE_STORE_KEY).then((value: unknown) => {
      if (cancelled) return;
      const enabled = normalizeMaxExpandPerformanceModeEnabled(value);
      cacheMaxExpandPerformanceModeEnabled(enabled);
      setMaxExpandPerformanceModeEnabled(enabled);
      if (!enabled) preloadMaxExpandContentEager();
    }).catch(() => { });
    const unsubscribe = window.api.onSettingsChanged((channel: string, value: unknown) => {
      if (cancelled) return;
      if (channel === `store:${MAXEXPAND_PERFORMANCE_MODE_STORE_KEY}`) {
        const enabled = normalizeMaxExpandPerformanceModeEnabled(value);
        cacheMaxExpandPerformanceModeEnabled(enabled);
        setMaxExpandPerformanceModeEnabled(enabled);
        if (!enabled) preloadMaxExpandContentEager();
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
      unsubExpand();
      unsubMaxExpand();
      window.removeEventListener('expand-nav-layout-changed', handleLocalExpandLayoutChange);
      window.removeEventListener('maxexpand-nav-layout-changed', handleLocalMaxExpandLayoutChange);
    };
  }, []);

  return {
    navLayoutConfig,
    maxExpandNavLayoutConfig,
    maxExpandPerformanceModeEnabled,
    preloadEagerWhenPerformanceModeDisabled,
  };
}
