

/**
 * @file useUrlFavoritesPersistence.ts
       
 */

import { useEffect, useRef, useState } from 'react';
import { fetchWebsiteTitle } from '../../../../../../api/site/siteMetaApi';
import { STORE_KEY, FOCUS_KEY, LOCAL_STORAGE_KEY } from '../config/urlFavoritesConfig';
import type { UrlFavoriteItem } from '../types/urlFavoritesTypes';
import { normalizeUrl, sanitizeFavorites, persistFavorites } from '../utils/urlFavoritesUtils';

export interface UseUrlFavoritesPersistenceReturn {
  favorites: UrlFavoriteItem[];
  setFavorites: React.Dispatch<React.SetStateAction<UrlFavoriteItem[]>>;
  loaded: boolean;
}

export function useUrlFavoritesPersistence(
  onExpand: (item: UrlFavoriteItem) => void,
  onFocused: (id: number) => void,
): UseUrlFavoritesPersistenceReturn {
  const [favorites, setFavorites] = useState<UrlFavoriteItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const titleResolvingIdsRef = useRef<Set<number>>(new Set());
  const skipPersistOnceRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const applyFavorites = (data: unknown): void => {
      if (!Array.isArray(data)) return;
      skipPersistOnceRef.current = true;
      setFavorites(sanitizeFavorites(data));
    };

    window.api.storeRead(STORE_KEY).then((data) => {
      if (cancelled) return;
      if (Array.isArray(data) && data.length > 0) {
        applyFavorites(data);
      } else {
        try {
          const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (raw) {
            const items = sanitizeFavorites(JSON.parse(raw) as unknown[]);
            applyFavorites(items);
            window.api.storeWrite(STORE_KEY, items).catch(() => { });
          }
        } catch { /* noop */ }
      }
      setLoaded(true);
    }).catch(() => {
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (raw) applyFavorites(JSON.parse(raw) as unknown[]);
      } catch { /* noop */ }
      if (!cancelled) setLoaded(true);
    });

    const unsub = window.api.onSettingsChanged((channel: string, value: unknown) => {
      if (cancelled) return;
      if (channel === `store:${STORE_KEY}`) {
        applyFavorites(value);
      }
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    if (skipPersistOnceRef.current) {
      skipPersistOnceRef.current = false;
      return;
    }
    persistFavorites(favorites);
  }, [favorites, loaded]);

  useEffect(() => {
    if (!loaded || favorites.length === 0) return;

    const pendingItems = favorites.filter((item) => {
      const hasResolvedTitle = item.title.trim() && item.title.trim() !== item.url;
      return !hasResolvedTitle && !titleResolvingIdsRef.current.has(item.id);
    });

    if (pendingItems.length === 0) return;

    pendingItems.forEach((item) => {
      titleResolvingIdsRef.current.add(item.id);
      fetchWebsiteTitle(item.url)
        .then((title) => {
          const nextTitle = title.trim();
          if (!nextTitle) return;
          setFavorites((prev) => prev.map((row) => (
            row.id === item.id
              ? { ...row, title: nextTitle }
              : row
          )));
        })
        .finally(() => {
          titleResolvingIdsRef.current.delete(item.id);
        });
    });
  }, [favorites, loaded]);

  useEffect(() => {
    if (!loaded || favorites.length === 0) return;
    let targetUrl = '';
    try {
      const raw = localStorage.getItem(FOCUS_KEY) ?? '';
      targetUrl = normalizeUrl(raw);
    } catch {
      targetUrl = '';
    }
    if (!targetUrl) return;

    const matched = favorites.find((item) => item.url.toLowerCase() === targetUrl.toLowerCase());
    if (!matched) return;

    onExpand(matched);
    onFocused(matched.id);

    try {
      localStorage.removeItem(FOCUS_KEY);
    } catch { /* noop */ }

    window.requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`[data-url-favorite-id="${matched.id}"]`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }, [loaded, favorites]);

  return { favorites, setFavorites, loaded };
}
