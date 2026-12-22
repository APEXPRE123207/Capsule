

import { useEffect, useState } from 'react';
import {
  getLoadedMaxExpandContentEager,
  loadMaxExpandContentEager,
} from '../maxExpandContentEagerLoader';

type EagerComponent = React.ComponentType | undefined;

export function useEagerContentLoader(performanceModeEnabled: boolean): EagerComponent {
  const [loaded, setLoaded] = useState<EagerComponent>(getLoadedMaxExpandContentEager);

  useEffect(() => {
    if (performanceModeEnabled || loaded) return undefined;
    let cancelled = false;
    loadMaxExpandContentEager().then((module) => {
      if (cancelled) return;
      setLoaded(() => module.default);
    }).catch(() => { });
    return () => { cancelled = true; };
  }, [performanceModeEnabled, loaded]);

  useEffect(() => {
    if (performanceModeEnabled || loaded) return;
    let cancelled = false;
    loadMaxExpandContentEager().then((module) => {
      if (cancelled) return;
      setLoaded(() => module.default);
    }).catch(() => { });
    return () => { cancelled = true; };
  }, [performanceModeEnabled, loaded]);

  return loaded;
}
