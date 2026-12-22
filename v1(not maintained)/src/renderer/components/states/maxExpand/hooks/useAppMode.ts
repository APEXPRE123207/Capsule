

import { useEffect, useState } from 'react';
import useIslandStore from '../../../../store/slices';
import { MAXEXPAND_APP_MODE_ENABLED_STORE_KEY, MAXEXPAND_APP_MODE_CHANGED_EVENT } from '../components/setting/utils/settingsConfig';

export function useAppMode(): { appModeEnabled: boolean; appModeLoaded: boolean } {
  const appModeEnabled = useIslandStore((state) => state.maxExpandAppModeEnabled);
  const [appModeLoaded, setAppModeLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let changed = false;
    const applyChange = (value: unknown): void => {
      if (cancelled) return;
      changed = true;
      const enabled = value === true;
      const store = useIslandStore.getState();
      if (enabled && !store.maxExpandAppModeEnabled) store.showMaxExpandLauncher();
      useIslandStore.setState({ maxExpandAppModeEnabled: enabled });
      setAppModeLoaded(true);
    };
    const unsubscribe = window.api.onSettingsChanged((channel: string, value: unknown) => {
      if (channel === `store:${MAXEXPAND_APP_MODE_ENABLED_STORE_KEY}`) applyChange(value);
    });
    const handleLocalChange = (event: Event): void => {
      applyChange((event as CustomEvent<unknown>).detail);
    };
    window.addEventListener(MAXEXPAND_APP_MODE_CHANGED_EVENT, handleLocalChange);

    const load = async (): Promise<void> => {
      try {
        const value = await window.api.storeRead(MAXEXPAND_APP_MODE_ENABLED_STORE_KEY);
        if (cancelled || changed) return;
        
        useIslandStore.setState({ maxExpandAppModeEnabled: value === true });
      } catch {
        
      } finally {
        if (!cancelled) setAppModeLoaded(true);
      }
    };
    void load();

    return () => {
      cancelled = true;
      unsubscribe();
      window.removeEventListener(MAXEXPAND_APP_MODE_CHANGED_EVENT, handleLocalChange);
    };
  }, []);

  return { appModeEnabled, appModeLoaded };
}
