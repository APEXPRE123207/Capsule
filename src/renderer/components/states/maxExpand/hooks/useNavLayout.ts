

import { useEffect, useState } from 'react';
import {
  MAXEXPAND_NAV_LAYOUT_STORE_KEY,
  normalizeMaxExpandNavLayoutConfig,
  type MaxExpandNavLayoutConfig,
} from '../components/setting/utils/settingsConfig';

interface UseNavLayoutResult {
  navLayoutConfig: MaxExpandNavLayoutConfig;
  navLayoutLoaded: boolean;
}

export function useNavLayout(enabled = true): UseNavLayoutResult {
  const [navLayoutConfig, setNavLayoutConfig] = useState<MaxExpandNavLayoutConfig>([]);
  const [navLayoutLoaded, setNavLayoutLoaded] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setNavLayoutLoaded(false);
      return;
    }
    let cancelled = false;
    let changed = false;
    window.api.storeRead(MAXEXPAND_NAV_LAYOUT_STORE_KEY).then((data: unknown) => {
      if (cancelled || changed) return;
      const normalized = normalizeMaxExpandNavLayoutConfig(data);
      setNavLayoutConfig(normalized);
      setNavLayoutLoaded(true);
    }).catch(() => { });
    const unsub = window.api.onSettingsChanged((channel: string, value: unknown) => {
      if (cancelled) return;
      if (channel === `store:${MAXEXPAND_NAV_LAYOUT_STORE_KEY}`) {
        changed = true;
        setNavLayoutConfig(normalizeMaxExpandNavLayoutConfig(value));
        setNavLayoutLoaded(true);
      }
    });
    const handleLocalChange = (e: Event): void => {
      if (cancelled) return;
      changed = true;
      const detail = (e as CustomEvent).detail;
      setNavLayoutConfig(normalizeMaxExpandNavLayoutConfig(detail));
      setNavLayoutLoaded(true);
    };
    window.addEventListener('maxexpand-nav-layout-changed', handleLocalChange);
    return () => { cancelled = true; unsub(); window.removeEventListener('maxexpand-nav-layout-changed', handleLocalChange); };
  }, [enabled]);

  return { navLayoutConfig, navLayoutLoaded };
}
