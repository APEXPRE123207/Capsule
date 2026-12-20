

import { useEffect, useState } from 'react';

export function useExpandTabAnimation(): boolean {
  const [tabAnimation, setTabAnimation] = useState(true);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead('expand-tab-animation').then((v: unknown) => {
      if (cancelled) return;
      if (v === false) setTabAnimation(false);
    }).catch(() => { });
    const unsub = window.api.onSettingsChanged((channel: string, value: unknown) => {
      if (cancelled) return;
      if (channel === 'settings:expand-tab-animation') setTabAnimation(value !== false);
    });
    return () => { cancelled = true; unsub(); };
  }, []);

  return tabAnimation;
}
