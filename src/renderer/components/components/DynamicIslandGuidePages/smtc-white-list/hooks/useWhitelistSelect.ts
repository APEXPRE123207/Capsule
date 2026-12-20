/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
  
 *
      
 * Copyright (C) 2026 pyisland.com
 *
   [](https://github.com/  APEX)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 */

/**
 * @file useWhitelistSelect.ts
       
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { canonicalizeMusicWhitelistEntry, normalizeMusicWhitelist } from '../../../../../utils/musicWhitelist';
import { WHITELIST_OPTIONS } from '../config/whitelistOptions';

const DEFAULT_SELECTED = WHITELIST_OPTIONS.filter((opt) => opt.defaultSelected).map((opt) => opt.value);

interface UseWhitelistSelectReturn {

  selected: string[];

  toggle: (value: string) => void;
}

export function useWhitelistSelect(): UseWhitelistSelectReturn {
  const [selected, setSelected] = useState<string[]>(DEFAULT_SELECTED);
  const selectionChangedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    window.api.musicWhitelistGet().then((list) => {
      if (!cancelled && !selectionChangedRef.current && Array.isArray(list)) {
        setSelected(normalizeMusicWhitelist(list));
      }
    }).catch(() => { });
    return () => { cancelled = true; };
  }, []);

  const toggle = useCallback((value: string): void => {
    selectionChangedRef.current = true;
    const sourceId = canonicalizeMusicWhitelistEntry(value);
    setSelected((prev) => {
      const current = normalizeMusicWhitelist(prev);
      const next = current.includes(sourceId)
        ? current.filter((v) => v !== sourceId)
        : [...current, sourceId];
      window.api.musicWhitelistSet(next).catch(() => { });
      return next;
    });
  }, []);

  return { selected, toggle };
}
