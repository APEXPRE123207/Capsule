

import { useEffect, useState } from 'react';

export function useTabAnimation(): boolean {
  const [tabAnimation, setTabAnimation] = useState(true);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead('maxexpand-tab-animation').then((v: unknown) => {
      if (cancelled) return;
      if (v === false) setTabAnimation(false);
    }).catch(() => { });
    const unsub = window.api.onSettingsChanged((channel: string, value: unknown) => {
      if (cancelled) return;
      if (channel === 'settings:maxexpand-tab-animation') setTabAnimation(value !== false);
    });
    return () => { cancelled = true; unsub(); };
  }, []);

  return tabAnimation;
}
