

import { useCallback, useEffect, useRef, useState } from 'react';

export type IslandCornerStyle = 'rounded' | 'concave';
export const ISLAND_CORNER_STYLE_STORE_KEY = 'island-corner-style';

function normalizeCornerStyle(value: unknown): IslandCornerStyle {
  return value === 'concave' ? 'concave' : 'rounded';
}

export function useIslandCornerStyle(): readonly [IslandCornerStyle, (value: IslandCornerStyle) => void, boolean] {
  const [style, setStyle] = useState<IslandCornerStyle>('rounded');
  const [saveFailed, setSaveFailed] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    let cancelled = false;
    let updated = false;
    const apply = (value: unknown): void => {
      updated = true;
      setStyle(normalizeCornerStyle(value));
      setSaveFailed(false);
    };
    const unsubscribe = window.api.onSettingsChanged((channel, value) => {
      if (channel === `store:${ISLAND_CORNER_STYLE_STORE_KEY}`) apply(value);
    });
    const load = async (): Promise<void> => {
      try {
        const value = await window.api.storeRead(ISLAND_CORNER_STYLE_STORE_KEY);
        
        if (!cancelled && !updated) setStyle(normalizeCornerStyle(value));
      } catch {
        
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    void load();
    return () => {
      cancelled = true;
      requestId.current += 1;
      unsubscribe?.();
    };
  }, []);

  const changeStyle = useCallback((value: IslandCornerStyle): void => {
    const currentRequest = ++requestId.current;
    setSaveFailed(false);
    const save = async (): Promise<void> => {
      try {
        const saved = await window.api.storeWrite(ISLAND_CORNER_STYLE_STORE_KEY, value);
        if (currentRequest === requestId.current) setSaveFailed(!saved);
      } catch {
        if (currentRequest === requestId.current) setSaveFailed(true);
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    void save();
  }, []);

  return [style, changeStyle, saveFailed] as const;
}
