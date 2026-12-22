

import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { URL_FAVORITES_STORE_KEY } from '../config/notificationConstants';
import { sanitizeFavorites } from '../utils/notificationHelpers';

interface UseNotificationFavoritesResult {
  favoriteUrlSet: Set<string>;
  setFavoriteUrlSet: Dispatch<SetStateAction<Set<string>>>;
}

export function useNotificationFavorites(
  type: string | undefined,
  urls: string[] | undefined,
): UseNotificationFavoritesResult {
  const [favoriteUrlSet, setFavoriteUrlSet] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (type !== 'clipboard-url') return;
    let cancelled = false;
    window.api.storeRead(URL_FAVORITES_STORE_KEY).then((data) => {
      if (cancelled) return;
      const items = sanitizeFavorites(data);
      if (items.length > 0) {
        setFavoriteUrlSet(new Set(items.map(item => item.url.toLowerCase())));
        return;
      }
      try {
        const raw = localStorage.getItem('eIsland_url_favorites');
        const fallbackItems = raw ? sanitizeFavorites(JSON.parse(raw) as unknown[]) : [];
        setFavoriteUrlSet(new Set(fallbackItems.map(item => item.url.toLowerCase())));
      } catch {
        setFavoriteUrlSet(new Set());
      }
    }).catch(() => {
      try {
        const raw = localStorage.getItem('eIsland_url_favorites');
        const fallbackItems = raw ? sanitizeFavorites(JSON.parse(raw) as unknown[]) : [];
        if (!cancelled) setFavoriteUrlSet(new Set(fallbackItems.map(item => item.url.toLowerCase())));
      } catch {
        if (!cancelled) setFavoriteUrlSet(new Set());
      }
    });

    return () => {
      cancelled = true;
    };
  }, [type, urls]);

  return { favoriteUrlSet, setFavoriteUrlSet };
}
