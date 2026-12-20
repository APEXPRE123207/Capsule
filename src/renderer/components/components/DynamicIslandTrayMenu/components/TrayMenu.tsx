

import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { TRAY_MENU_ITEMS } from '../config/trayMenuItems';
import { useTrayMenuState } from '../hooks/useTrayMenuState';
import { useTrayNowPlaying } from '../hooks/useTrayNowPlaying';
import { hasPlaybackTimeline } from '../utils/trayPlayback';
import { TrayMenuItem } from './TrayMenuItem';
import { TrayMenuSkeleton } from './TrayMenuSkeleton';
import { TrayMusicCard } from './TrayMusicCard';
import { TrayUserCard } from './TrayUserCard';
import '../styles/tray-menu.css';

export function TrayMenu(): ReactElement {
  const { t } = useTranslation();
  const { menuState, user, openCount, visible } = useTrayMenuState();
  const { nowPlaying, loading, togglePlayback, playPrevious, playNext, seekTo } = useTrayNowPlaying(openCount);
  const rootRef = useRef<HTMLDivElement | null>(null);
  
  const musicCardWithSeek = loading || hasPlaybackTimeline(nowPlaying);

  
  useLayoutEffect(() => {
    if (!menuState || !rootRef.current) return undefined;
    const height = rootRef.current.offsetHeight;
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => window.api.trayMenuReady(height));
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [menuState, openCount, musicCardWithSeek]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') window.api.trayMenuClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!menuState) return <TrayMenuSkeleton />;

  const visibleItems = TRAY_MENU_ITEMS.filter((item) => item.kind === 'separator' || !item.standaloneOnly || menuState.standaloneMode);

  return (
    <div ref={rootRef} className="tray-menu" role="menu" aria-label={t('tray.menuLabel')}>
      <TrayUserCard user={user} />
      <TrayMusicCard nowPlaying={nowPlaying} loading={loading} openCount={openCount} menuVisible={visible} onTogglePlayback={togglePlayback} onPrevious={playPrevious} onNext={playNext} onSeek={seekTo} />
      <div className="tray-menu-list">
        {visibleItems.map((item) => {
          if (item.kind === 'separator') {
            return <div key={item.id} className="tray-menu-separator" role="separator" />;
          }
          return (
            <TrayMenuItem
              key={item.action}
              label={t(item.labelKey)}
              checked={item.kind === 'toggle' ? menuState.alwaysOnTop : undefined}
              disabled={Boolean(item.requiresWindow) && !menuState.windowAvailable}
              danger={item.danger}
              onSelect={() => window.api.trayMenuAction(item.action)}
            />
          );
        })}
      </div>
    </div>
  );
}
