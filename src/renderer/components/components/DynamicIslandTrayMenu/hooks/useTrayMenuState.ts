

import { useEffect, useState } from 'react';
import i18n from '../../../../i18n';
import { readTrayUserSummary } from '../utils/trayUserSummary';
import type { TrayMenuState } from '../../../../../shared/trayMenu';
import type { TrayUserSummary } from '../types';

interface TrayMenuSnapshot {

  menuState: TrayMenuState | null;

  user: TrayUserSummary;

  openCount: number;

  visible: boolean;
}

export function useTrayMenuState(): TrayMenuSnapshot {
  const [snapshot, setSnapshot] = useState<TrayMenuSnapshot>(() => ({
    menuState: null,
    user: readTrayUserSummary(),
    openCount: 0,
    visible: false,
  }));

  
  useEffect(() => {
    const handleFocus = (): void => setSnapshot((previous) => (previous.visible ? previous : { ...previous, visible: true }));
    const handleBlur = (): void => setSnapshot((previous) => (previous.visible ? { ...previous, visible: false } : previous));
    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  useEffect(() => {
    
    const handleOpen = async (menuState: TrayMenuState): Promise<void> => {
      if (i18n.language !== menuState.language) {
        try {
          await i18n.changeLanguage(menuState.language);
        } catch {
          
        }
      }
      setSnapshot((previous) => ({
        menuState,
        user: readTrayUserSummary(),
        openCount: previous.openCount + 1,
        visible: true,
      }));
    };
    const unsubscribe = window.api.onTrayMenuOpen((menuState) => {
      // eslint-disable-next-line promise/prefer-await-to-then
      handleOpen(menuState).catch(() => undefined);
    });
    
    window.api.trayMenuMounted();
    return unsubscribe;
  }, []);

  return snapshot;
}
